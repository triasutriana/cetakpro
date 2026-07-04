<?php
// compress.php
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

$file = $_FILES['image']['tmp_name'];
$originalSize = filesize($file);
$apiKey = 'Brylhg8pyjVZgTgC9kRzBxNfpH6gY638'; // USER's Tinify API Key

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, "https://api.tinify.com/shrink");
curl_setopt($ch, CURLOPT_USERPWD, "api:" . $apiKey);
curl_setopt($ch, CURLOPT_POSTFIELDS, file_get_contents($file));
curl_setopt($ch, CURLOPT_BINARYTRANSFER, true);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$error = curl_error($ch);
curl_close($ch);

if ($httpCode !== 201) {
    http_response_code(500);
    echo json_encode(['error' => 'Compression failed', 'details' => json_decode($response), 'curl_error' => $error]);
    exit;
}

// Add original size for frontend info
$responseData = json_decode($response, true);
$responseData['input'] = ['size' => $originalSize];

echo json_encode($responseData);
