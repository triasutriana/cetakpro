<?php
require_once __DIR__ . '/../auth/check_auth.php';
require_once __DIR__ . '/../config/database.php';

$stmt = $pdo->prepare("SELECT id, api_key FROM api_keys WHERE service_name = 'gemini' AND status = 'active' ORDER BY usage_count ASC LIMIT 1");
$stmt->execute();
$keyData = $stmt->fetch();
$apiKey = $keyData['api_key'] ?? 'MISSING_KEY';

$apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models';

$ch = curl_init($apiUrl . '?key=' . $apiKey);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
curl_setopt($ch, CURLOPT_TIMEOUT, 45);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

$result = json_decode($response, true);
if (isset($result['models'])) {
    foreach ($result['models'] as $model) {
        if (strpos($model['name'], 'gemini') !== false) {
            echo $model['name'] . "\n";
        }
    }
} else {
    echo "Failed to fetch models\n";
    echo $response;
}
