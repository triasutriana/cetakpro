<?php
require_once __DIR__ . '/../auth/check_auth.php';
/**
 * Clipdrop API Proxy for Remove Background
 * Terintegrasi dengan tabel api_keys untuk auto-fallback
 */

require_once '../config/database.php';
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

header('Content-Type: application/json');

function getActiveKey($pdo) {
    $stmt = $pdo->prepare("SELECT api_key FROM api_keys WHERE service_name = 'clipdrop' AND status = 'active' ORDER BY id ASC LIMIT 1");
    $stmt->execute();
    return $stmt->fetchColumn();
}

function markKeyExhausted($pdo, $key) {
    $stmt = $pdo->prepare("UPDATE api_keys SET status = 'exhausted' WHERE api_key = ?");
    $stmt->execute([$key]);
}

function incrementKeyUsage($pdo, $key) {
    $stmt = $pdo->prepare("UPDATE api_keys SET usage_count = usage_count + 1 WHERE api_key = ?");
    $stmt->execute([$key]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid request method.']);
    exit;
}

if (!isset($_FILES['image_file'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing image_file.']);
    exit;
}

$file = $_FILES['image_file'];
if ($file['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(["error" => "Gagal mengunggah file. Kode error: " . $file['error']]);
    exit;
}

$imagePath = $file['tmp_name'];

// Maksimal mencoba 3 key yang berbeda jika ada yang limit
$maxRetries = 3;
$attempt = 0;
$success = false;
$responseBuffer = null;
$errorMessage = "Failed to process image.";

while ($attempt < $maxRetries && !$success) {
    $attempt++;
    $apiKey = getActiveKey($pdo);
    
    if (!$apiKey) {
        $errorMessage = "Semua API Key Clipdrop habis atau tidak tersedia.";
        break;
    }

    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, "https://clipdrop-api.co/remove-background/v1");
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_TIMEOUT, 60);

    $postData = [
        'image_file' => new CURLFile($imagePath, $file['type'], $file['name'])
    ];
    curl_setopt($ch, CURLOPT_POSTFIELDS, $postData);

    $headers = [
        "x-api-key: " . $apiKey
    ];
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);
    curl_close($ch);

    if ($curlError) {
        $errorMessage = "Gagal menghubungi Clipdrop: " . $curlError;
        break;
    }

    if ($httpCode == 200) {
        $success = true;
        $responseBuffer = $response;
        incrementKeyUsage($pdo, $apiKey);
    } else if ($httpCode == 402 || $httpCode == 403) {
        // Key is exhausted or invalid, mark it
        markKeyExhausted($pdo, $apiKey);
        $errorMessage = "API Key limit exceeded, trying another key...";
        continue;
    } else {
        // Some other error (e.g. 400 Bad Request, image too large, etc.)
        // Try to decode Clipdrop's JSON error if available
        $decoded = json_decode($response, true);
        $serverErr = isset($decoded['error']) ? $decoded['error'] : $response;
        $errorMessage = "Clipdrop API Error ($httpCode): " . $serverErr;
        break;
    }
}

if ($success && $responseBuffer) {
    // Return transparent PNG directly
    header('Content-Type: image/png');
    echo $responseBuffer;
} else {
    http_response_code(400);
    echo json_encode(['error' => $errorMessage]);
}
