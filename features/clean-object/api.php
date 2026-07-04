<?php
require_once '../../config/database.php';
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
    echo json_encode(['error' => 'Invalid request method.']);
    exit;
}

if (!isset($_FILES['image_file']) || !isset($_FILES['mask_file'])) {
    echo json_encode(['error' => 'Missing image_file or mask_file.']);
    exit;
}

$imagePath = $_FILES['image_file']['tmp_name'];
$maskPath = $_FILES['mask_file']['tmp_name'];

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
    curl_setopt($ch, CURLOPT_URL, "https://clipdrop-api.co/cleanup/v1");
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);

    $postData = [
        'image_file' => new CURLFile($imagePath, $_FILES['image_file']['type'], $_FILES['image_file']['name']),
        'mask_file' => new CURLFile($maskPath, $_FILES['mask_file']['type'], $_FILES['mask_file']['name'])
    ];
    curl_setopt($ch, CURLOPT_POSTFIELDS, $postData);

    $headers = [
        "x-api-key: " . $apiKey
    ];
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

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
        $errorMessage = "Clipdrop API Error ($httpCode): " . $response;
        break;
    }
}

if ($success && $responseBuffer) {
    // Return image directly
    header('Content-Type: image/jpeg');
    echo $responseBuffer;
} else {
    http_response_code(400);
    echo json_encode(['error' => $errorMessage]);
}
