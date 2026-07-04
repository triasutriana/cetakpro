<?php
require_once __DIR__ . '/../auth/check_auth.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!isset($input['text'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Input text diperlukan.']);
    exit;
}

$textToTranslate = trim($input['text']);

if (empty($textToTranslate)) {
    echo json_encode(['success' => true, 'translated_text' => '']);
    exit;
}

require_once __DIR__ . '/../config/database.php';

// Mengambil kunci API dari Gudang API (Database)
$stmt = $pdo->prepare("SELECT id, api_key FROM api_keys WHERE service_name = 'gemini' AND status = 'active' ORDER BY usage_count ASC LIMIT 1");
$stmt->execute();
$keyData = $stmt->fetch();

if (!$keyData) {
    // Fallback ke config default jika di DB kosong
    $api_config = require 'api_keys.php';
    $apiKey = $api_config['gemini']['api_key'];
} else {
    $apiKey = $keyData['api_key'];
    // Update usage count
    $pdo->prepare("UPDATE api_keys SET usage_count = usage_count + 1 WHERE id = ?")->execute([$keyData['id']]);
}

$apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

$systemPrompt = "Anda adalah penerjemah handal. Terjemahkan teks yang diberikan dari Bahasa Indonesia ke Bahasa Inggris. JANGAN berikan penjelasan apapun. JANGAN berikan teks tambahan apapun. HANYA berikan hasil terjemahannya saja.";

$data = [
    'contents' => [
        [
            'parts' => [
                ['text' => $systemPrompt . "\n\nTeks:\n" . $textToTranslate]
            ]
        ]
    ],
    'generationConfig' => [
        'temperature' => 0.3
    ]
];

$maxRetries = 3;
$retryCount = 0;
$httpCode = 0;

while ($retryCount < $maxRetries) {
    $ch = curl_init($apiUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json',
        'x-goog-api-key: ' . $apiKey
    ]);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_TIMEOUT, 30);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    curl_close($ch);
    
    if ($httpCode === 503 || $httpCode === 429) {
        $retryCount++;
        sleep(2);
    } else {
        break;
    }
}

if ($httpCode === 200) {
    $result = json_decode($response, true);
    if (isset($result['candidates'][0]['content']['parts'][0]['text'])) {
        $translatedText = trim($result['candidates'][0]['content']['parts'][0]['text']);
        echo json_encode(['success' => true, 'translated_text' => $translatedText]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Format balasan AI tidak sesuai.']);
    }
} else {
    http_response_code(500);
    $errorDetails = json_decode($response, true);
    $msg = isset($errorDetails['error']['message']) ? $errorDetails['error']['message'] : 'Gagal menghubungi AI.';
    echo json_encode(['error' => 'API Error: ' . $msg]);
}
?>
