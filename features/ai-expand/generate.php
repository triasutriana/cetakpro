<?php
// features/ai-expand/generate.php
header('Content-Type: application/json');
require_once __DIR__ . '/../../config/api_manager.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(['error' => 'No image uploaded or upload error.']);
    exit;
}

$apiUrl = 'https://image-api.photoroom.com/v2/edit';
$file = $_FILES['image']['tmp_name'];
$fileName = $_FILES['image']['name'];
$fileType = $_FILES['image']['type'];

$outputSize = isset($_POST['outputSize']) ? $_POST['outputSize'] : '1920x1080';

$maxRetries = 15;
$attempt = 0;
$success = false;
$response = null;
$errorMsg = 'Failed to generate image.';

// Setup CURL file
$cFile = new CURLFile($file, $fileType, $fileName);
$postData = [
    'imageFile' => $cFile,
    'outputSize' => $outputSize,
    'referenceBox' => 'originalImage',
    'removeBackground' => 'false',
    'expand.mode' => 'ai.auto'
];

while ($attempt < $maxRetries && !$success) {
    $attempt++;
    
    // API Key Rotation
    $apiKey = getRandomApiKey('photoroom');
    
    if (!$apiKey) {
        $errorMsg = "Semua API Key Photoroom telah habis limitnya. Harap tambahkan key baru di Panel Admin.";
        break;
    }
    
    $ch = curl_init();
    curl_setopt_array($ch, [
        CURLOPT_URL => $apiUrl,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $postData,
        CURLOPT_SSL_VERIFYPEER => false,
        CURLOPT_TIMEOUT => 60,
        CURLOPT_HTTPHEADER => [
            'x-api-key: ' . $apiKey
        ]
    ]);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);
    curl_close($ch);

    if ($httpCode === 200) {
        $success = true;
        incrementKeyUsage($apiKey); // Track usage stats
        file_put_contents('error_log.txt', date('Y-m-d H:i:s') . " - Photoroom Expand Success with key: " . substr($apiKey, 0, 15) . "...\n", FILE_APPEND);
        break;
    } else {
        $decodedResponse = json_decode($response, true);
        
        // Auto-disable exhausted keys and retry
        if ($httpCode === 402 || (isset($decodedResponse['error']['message']) && stripos($decodedResponse['error']['message'], 'exhausted') !== false)) {
            markKeyExhausted($apiKey);
            file_put_contents('error_log.txt', date('Y-m-d H:i:s') . " - Expand Attempt $attempt: Key exhausted, retrying...\n", FILE_APPEND);
            continue; 
        } else {
            // Fatal errors
            $msg = isset($decodedResponse['error']['message']) ? $decodedResponse['error']['message'] : json_encode($decodedResponse['error']);
            $errorMsg = 'Photoroom Error: ' . $msg;
            file_put_contents('error_log.txt', date('Y-m-d H:i:s') . " - Photoroom Expand Fatal Error HTTP $httpCode: $response\n", FILE_APPEND);
            break;
        }
    }
}

if (!$success) {
    http_response_code(500);
    echo json_encode(['error' => $errorMsg]);
    exit;
}

// Convert raw binary image to Base64 to return directly to frontend
$base64 = 'data:image/jpeg;base64,' . base64_encode($response);

echo json_encode([
    'success' => true,
    'image_url' => $base64
]);
?>
