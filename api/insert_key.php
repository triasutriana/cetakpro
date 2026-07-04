<?php
require_once __DIR__ . '/../config/database.php';

$apiKey = 'YOUR_OPENROUTER_API_KEY_HERE';

$stmt = $pdo->prepare("SELECT id FROM api_keys WHERE api_key = ?");
$stmt->execute([$apiKey]);
if (!$stmt->fetch()) {
    $stmt = $pdo->prepare("INSERT INTO api_keys (service_name, api_key, status, usage_count) VALUES ('openrouter', ?, 'active', 0)");
    $stmt->execute([$apiKey]);
    echo "Inserted openrouter key.\n";
} else {
    echo "Key already exists.\n";
}
