<?php
// extract.php
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(['error' => 'No file uploaded or upload error']);
    exit;
}

$apiKey = '92946b275088957'; // USER's OCR.Space API Key
$language = isset($_POST['language']) ? $_POST['language'] : 'eng';

$file = $_FILES['image']['tmp_name'];
$fileType = $_FILES['image']['type'];

$ch = curl_init();
$base64 = 'data:' . $fileType . ';base64,' . base64_encode(file_get_contents($file));

$postData = array(
    'apikey' => $apiKey,
    'language' => $language,
    'base64image' => $base64,
    'isOverlayRequired' => 'false'
);

curl_setopt($ch, CURLOPT_URL, "https://api.ocr.space/parse/image");
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, $postData);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$error = curl_error($ch);
curl_close($ch);

if ($httpCode !== 200) {
    http_response_code(500);
    echo json_encode(['error' => 'OCR parsing failed. HTTP Code: ' . $httpCode, 'details' => json_decode($response), 'curl_error' => $error]);
    exit;
}

// Return the direct response from OCR.space
echo $response;
