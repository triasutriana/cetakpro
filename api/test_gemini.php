<?php
$_SERVER['REQUEST_METHOD'] = 'POST';
$payload = json_encode([
    'image_base64' => 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', // 1x1 transparent png
    'mime_type' => 'image/png',
    'prompt' => 'describe this'
]);

// Put payload in php://memory to simulate php://input
$stream = fopen('php://memory', 'r+');
fwrite($stream, $payload);
rewind($stream);
// Wait, we cannot override php://input easily like this.
// Better to just copy the script logic.

require_once __DIR__ . '/../config/database.php';

$stmt = $pdo->prepare("SELECT id, api_key FROM api_keys WHERE service_name = 'gemini' AND status = 'active' ORDER BY usage_count ASC LIMIT 1");
$stmt->execute();
$keyData = $stmt->fetch();
$apiKey = $keyData['api_key'] ?? 'MISSING_KEY';

$apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

$data = [
    'contents' => [
        [
            'parts' => [
                ['text' => 'describe this'],
                [
                    'inlineData' => [
                        'mimeType' => 'image/png',
                        'data' => 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='
                    ]
                ]
            ]
        ]
    ]
];

$ch = curl_init($apiUrl . '?key=' . $apiKey);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Content-Type: application/json'
]);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
curl_setopt($ch, CURLOPT_TIMEOUT, 45);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$error = curl_error($ch);
curl_close($ch);

echo "HTTP CODE: $httpCode\n";
echo "ERROR: $error\n";
echo "RESPONSE: $response\n";
