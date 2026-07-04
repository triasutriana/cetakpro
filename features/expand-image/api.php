<?php
/**
 * Clipdrop API Proxy for Uncrop (Expand Image)
 * Terintegrasi dengan tabel api_keys untuk auto-fallback
 */

require_once '../../config/database.php';
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

function getActiveKey($pdo) {
    $stmt = $pdo->prepare("SELECT id, api_key FROM api_keys WHERE service_name = 'clipdrop' AND status = 'active' ORDER BY id ASC LIMIT 1");
    $stmt->execute();
    return $stmt->fetch(PDO::FETCH_ASSOC);
}

function markKeyExhausted($pdo, $id) {
    $stmt = $pdo->prepare("UPDATE api_keys SET status = 'exhausted' WHERE id = ?");
    $stmt->execute([$id]);
}

function incrementKeyUsage($pdo, $id) {
    $stmt = $pdo->prepare("UPDATE api_keys SET usage_count = usage_count + 1 WHERE id = ?");
    $stmt->execute([$id]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!isset($_FILES['image_file'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Tidak ada file gambar yang dikirim.']);
        exit;
    }

    $file = $_FILES['image_file'];
    
    // Ambil parameter extend (default 0 jika tidak dikirim)
    $extend_left = isset($_POST['extend_left']) ? (int)$_POST['extend_left'] : 0;
    $extend_right = isset($_POST['extend_right']) ? (int)$_POST['extend_right'] : 0;
    $extend_up = isset($_POST['extend_up']) ? (int)$_POST['extend_up'] : 0;
    $extend_down = isset($_POST['extend_down']) ? (int)$_POST['extend_down'] : 0;

    // Validasi batas maksimal Clipdrop (2000px)
    if ($extend_left > 2000 || $extend_right > 2000 || $extend_up > 2000 || $extend_down > 2000) {
        http_response_code(400);
        echo json_encode(['error' => 'Perluasan melebihi batas maksimal 2000 piksel.']);
        exit;
    }

    if ($file['error'] !== UPLOAD_ERR_OK) {
        http_response_code(400);
        echo json_encode(["error" => "Gagal mengunggah file. Kode error: " . $file['error']]);
        exit;
    }

    $imagePath = $file['tmp_name'];

    $maxRetries = 3;
    $attempt = 0;
    $success = false;
    $imageBinary = null;
    $usedKeyId = null;
    $errorMessage = "Gagal memproses gambar.";

    while ($attempt < $maxRetries && !$success) {
        $attempt++;
        
        $keyRow = getActiveKey($pdo);
        if (!$keyRow) {
            $errorMessage = "Semua API Key Clipdrop habis atau tidak tersedia.";
            break;
        }

        $usedKeyId = $keyRow['id'];
        $apiKey = $keyRow['api_key'];

        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, "https://clipdrop-api.co/uncrop/v1");
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
        curl_setopt($ch, CURLOPT_TIMEOUT, 60);

        $postData = [
            'image_file' => new CURLFile($imagePath, $file['type'], $file['name']),
            'extend_left' => $extend_left,
            'extend_right' => $extend_right,
            'extend_up' => $extend_up,
            'extend_down' => $extend_down
        ];

        curl_setopt($ch, CURLOPT_POSTFIELDS, $postData);
        curl_setopt($ch, CURLOPT_HTTPHEADER, ["x-api-key: " . $apiKey]);

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curlError = curl_error($ch);
        curl_close($ch);

        if ($curlError) {
            $errorMessage = "Gagal menghubungi Clipdrop: " . $curlError;
            break;
        }

        if ($httpCode == 200) {
            $success = true;
            $imageBinary = $response;
            incrementKeyUsage($pdo, $usedKeyId);
        } else if ($httpCode == 402 || $httpCode == 403) {
            markKeyExhausted($pdo, $usedKeyId);
            $errorMessage = "API Key limit exceeded, trying another key...";
            continue;
        } else {
            $decoded = json_decode($response, true);
            $serverErr = isset($decoded['error']) ? $decoded['error'] : "API Error";
            $errorMessage = "Clipdrop API Error ($httpCode): " . $serverErr;
            break;
        }
    }

    if ($success && $imageBinary) {
        header('Content-Type: image/jpeg');
        echo $imageBinary;
    } else {
        http_response_code(400);
        header('Content-Type: application/json');
        echo json_encode(['error' => $errorMessage]);
    }
} else {
    http_response_code(405);
    echo json_encode(['error' => 'Method Not Allowed']);
}
