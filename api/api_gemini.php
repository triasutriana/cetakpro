<?php
require_once __DIR__ . '/../auth/check_auth.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!isset($input['judul']) || !isset($input['catatan'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Input judul dan catatan diperlukan.']);
    exit;
}

$judul = $input['judul'];
$catatan = $input['catatan'];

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

$systemPrompt = "Anda adalah Asisten Sekretaris Ahli yang bertugas menyusun Berita Acara Resmi.
Tugas Anda adalah mengambil 'Judul Rapat' dan 'Catatan Mentah' yang diberikan, lalu merangkainya menjadi teks Berita Acara resmi yang utuh.

Struktur yang WAJIB Anda gunakan (Berikan format HTML langsung tanpa tag pembuka ```html):
<p>Pada hari ini, telah dilaksanakan <strong>{Judul Rapat}</strong> yang dihadiri oleh peserta rapat sebagai berikut:</p>
<ul>
  <li>[Nama/Jabatan Peserta 1]</li>
  <li>[Nama/Jabatan Peserta 2]</li>
  (ekstrak dari catatan mentah)
</ul>
<p>Dalam rapat tersebut, telah dibahas dan disepakati hal-hal berikut:</p>
<ol>
  <li>[Poin Hasil Rapat 1]</li>
  <li>[Poin Hasil Rapat 2]</li>
  (rangkum dan tata bahasanya dari catatan mentah)
</ol>
<p>Demikian Berita Acara ini dibuat dengan sebenar-benarnya untuk dapat dipergunakan sebagaimana mestinya.</p>

ATURAN:
1. Hanya gunakan bahasa Indonesia yang sangat formal, baku, dan profesional.
2. JANGAN tambahkan Kop Surat, Tanggal, atau Tanda Tangan (karena akan otomatis di-generate oleh sistem PDF kami). Hanya cetak dari mulai paragraf pembuka ('Pada hari ini...') sampai paragraf penutup.
3. Kembalikan langsung raw HTML saja, JANGAN pakai markdown ```html.";

$prompt = "Judul Rapat: $judul\n\nCatatan Mentah:\n$catatan";

$data = [
    'contents' => [
        [
            'parts' => [
                ['text' => $systemPrompt . "\n\n---\n\n" . $prompt]
            ]
        ]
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
    
    if ($httpCode === 503) {
        $retryCount++;
        sleep(2); // Tunggu 2 detik sebelum mencoba lagi
    } else {
        break;
    }
}

if ($httpCode === 200) {
    $result = json_decode($response, true);
    if (isset($result['candidates'][0]['content']['parts'][0]['text'])) {
        $generatedHtml = $result['candidates'][0]['content']['parts'][0]['text'];
        
        // Bersihkan jika AI masih ngeyel pakai markdown
        $generatedHtml = preg_replace('/```html\s*/', '', $generatedHtml);
        $generatedHtml = preg_replace('/```/', '', $generatedHtml);
        
        echo json_encode(['success' => true, 'data' => trim($generatedHtml)]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Format balasan AI tidak sesuai.']);
    }
} else {
    http_response_code(500);
    $errorDetails = json_decode($response, true);
    $msg = isset($errorDetails['error']['message']) ? $errorDetails['error']['message'] : 'Gagal menghubungi Google AI.';
    echo json_encode(['error' => 'API Error: ' . $msg]);
}
?>
