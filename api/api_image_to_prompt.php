<?php
require_once __DIR__ . '/../auth/check_auth.php';
header('Content-Type: application/json');

// Mengizinkan akses dari frontend
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!isset($input['image_base64']) || !isset($input['mime_type'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Input gambar diperlukan.']);
    exit;
}

$imageBase64 = $input['image_base64'];
$mimeType = $input['mime_type'];
// Jika ada bagian "data:image/jpeg;base64," di awalnya, bersihkan.
if (strpos($imageBase64, ',') !== false) {
    $imageBase64 = explode(',', $imageBase64)[1];
}

$customPrompt = isset($input['prompt']) && trim($input['prompt']) !== '' 
    ? trim($input['prompt']) 
    : "Describe this image in extreme detail. Focus on lighting, composition, colors, subjects, background, and mood. Format the output as a highly detailed stable diffusion text prompt, separating keywords and phrases with commas.";

require_once __DIR__ . '/../config/database.php';

// Mengambil kunci API dari Gudang API (Database)
$stmt = $pdo->prepare("SELECT id, api_key FROM api_keys WHERE service_name = 'gemini' AND status = 'active' ORDER BY usage_count ASC LIMIT 1");
$stmt->execute();
$keyData = $stmt->fetch();

if (!$keyData) {
    // Fallback ke config default jika di DB kosong
    if (file_exists('api_keys.php')) {
        $api_config = require 'api_keys.php';
        $apiKey = $api_config['gemini']['api_key'];
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Tidak ada API Key Gemini yang tersedia.']);
        exit;
    }
} else {
    $apiKey = $keyData['api_key'];
    // Update usage count
    $pdo->prepare("UPDATE api_keys SET usage_count = usage_count + 1 WHERE id = ?")->execute([$keyData['id']]);
}

$apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

$data = [
    'contents' => [
        [
            'parts' => [
                ['text' => $customPrompt],
                [
                    'inlineData' => [
                        'mimeType' => $mimeType,
                        'data' => $imageBase64
                    ]
                ]
            ]
        ]
    ]
];

$maxRetries = 3;
$retryCount = 0;
$httpCode = 0;

while ($retryCount < $maxRetries) {
    // PENTING: gemini API key bisa lewat query string atau header x-goog-api-key
    $ch = curl_init($apiUrl . '?key=' . $apiKey);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json',
        'x-goog-api-key: ' . $apiKey
    ]);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_TIMEOUT, 45);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    curl_close($ch);
    
    if ($httpCode === 503) {
        $retryCount++;
        sleep(2);
    } else {
        break;
    }
}

if ($httpCode === 200) {
    $result = json_decode($response, true);
    if (isset($result['candidates'][0]['content']['parts'][0]['text'])) {
        $generatedText = $result['candidates'][0]['content']['parts'][0]['text'];
        echo json_encode(['success' => true, 'data' => trim($generatedText)]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Format balasan AI tidak sesuai.', 'raw' => $response]);
    }
} else {
    http_response_code(500);
    $errorDetails = json_decode($response, true);
    $msg = isset($errorDetails['error']['message']) ? $errorDetails['error']['message'] : 'Gagal menghubungi Google AI.';
    if ($response === false) {
        $msg = 'cURL Error: ' . $error;
    }
    echo json_encode([
        'error' => 'API Error: ' . $msg, 
        'http_code' => $httpCode,
        'raw_response' => $response
    ]);
}
?>
