<?php
// config/api_manager.php
require_once __DIR__ . '/database.php';

/**
 * Get a random active API key for a specific service.
 *
 * @param string $serviceName The name of the service (e.g., 'photoroom')
 * @return string|false The API key string, or false if no active keys are found.
 */
function getRandomApiKey($serviceName) {
    global $pdo;
    
    try {
        $stmt = $pdo->prepare("SELECT api_key FROM api_keys WHERE service_name = ? AND status = 'active' ORDER BY RAND() LIMIT 1");
        $stmt->execute([$serviceName]);
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($result) {
            return $result['api_key'];
        }
    } catch (PDOException $e) {
        // Log database error silently
        file_put_contents(__DIR__ . '/../error_log.txt', date('Y-m-d H:i:s') . " - API Manager Error: " . $e->getMessage() . "\n", FILE_APPEND);
    }
    
    return false;
}

/**
 * Mark a specific API key as exhausted so it won't be used again.
 *
 * @param string $apiKey The API key that has run out of quota.
 */
function markKeyExhausted($apiKey) {
    global $pdo;
    
    try {
        $stmt = $pdo->prepare("UPDATE api_keys SET status = 'exhausted' WHERE api_key = ?");
        $stmt->execute([$apiKey]);
        file_put_contents(__DIR__ . '/../error_log.txt', date('Y-m-d H:i:s') . " - API Key Exhausted and Marked: " . substr($apiKey, 0, 15) . "...\n", FILE_APPEND);
    } catch (PDOException $e) {
        file_put_contents(__DIR__ . '/../error_log.txt', date('Y-m-d H:i:s') . " - API Manager Exhaust Update Error: " . $e->getMessage() . "\n", FILE_APPEND);
    }
}

/**
 * Increment the usage count for tracking purposes (optional).
 */
function incrementKeyUsage($apiKey) {
    global $pdo;
    try {
        $stmt = $pdo->prepare("UPDATE api_keys SET usage_count = usage_count + 1 WHERE api_key = ?");
        $stmt->execute([$apiKey]);
    } catch (PDOException $e) {}
}
?>
