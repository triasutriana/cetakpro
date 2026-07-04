<?php
session_start();
if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'admin') {
    header('HTTP/1.1 403 Forbidden');
    exit('Akses Ditolak');
}

$db_host = 'localhost'; // Sesuaikan jika perlu
$db_user = 'root';      // Sesuaikan
$db_pass = '';          // Sesuaikan
$db_name = 'oneclick_db';

$filename = 'cetak_pro_backup_' . date('Y-m-d_His') . '.sql';
$temp_file = sys_get_temp_dir() . '/' . $filename;

// Jalankan mysqldump
$command = "mysqldump -u {$db_user} " . ($db_pass ? "-p{$db_pass} " : "") . "-h {$db_host} {$db_name} > \"{$temp_file}\" 2>&1";
exec($command, $output, $result_code);

if ($result_code === 0 && file_exists($temp_file)) {
    // Header untuk memaksa download
    header('Content-Description: File Transfer');
    header('Content-Type: application/octet-stream');
    header('Content-Disposition: attachment; filename="' . basename($filename) . '"');
    header('Expires: 0');
    header('Cache-Control: must-revalidate');
    header('Pragma: public');
    header('Content-Length: ' . filesize($temp_file));
    
    // Baca file dan langsung kirim ke output
    readfile($temp_file);
    
    // Hapus file sementara
    unlink($temp_file);
    exit;
} else {
    echo "Gagal membuat backup database. Pastikan mysqldump tersedia di server.";
    if (!empty($output)) {
        echo "<br>Error Details:<br>" . implode("<br>", $output);
    }
}
?>
