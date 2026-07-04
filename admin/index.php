<?php
session_start();
require_once __DIR__ . '/../config/database.php';

// Fitur auto-backup dinonaktifkan untuk mempercepat loading POST request.


// Cek apakah admin
if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'admin') {
    header('Location: ../index.php');
    exit;
}

$message = '';
$activeTab = isset($_GET['tab']) ? $_GET['tab'] : 'dashboard';

// Buat Tabel Templates jika belum ada
$pdo->exec("CREATE TABLE IF NOT EXISTS templates (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(100),
    desc_text TEXT,
    icon VARCHAR(50),
    category VARCHAR(50),
    color VARCHAR(50),
    glow VARCHAR(50),
    status VARCHAR(20) DEFAULT 'active',
    badge VARCHAR(20),
    rating VARCHAR(10),
    users VARCHAR(20),
    driveUrl VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)");

try {
    $pdo->exec("ALTER TABLE templates ADD COLUMN thumbnail VARCHAR(255) NULL");
} catch (PDOException $e) {
    // Column might already exist, ignore
}

try {
    $pdo->exec("ALTER TABLE users ADD COLUMN current_activity VARCHAR(255) NULL");
    $pdo->exec("ALTER TABLE users ADD COLUMN last_activity_time TIMESTAMP NULL");
} catch (PDOException $e) {
    // Columns might already exist, ignore
}

// Buat Tabel Tools jika belum ada
$pdo->exec("CREATE TABLE IF NOT EXISTS tools (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(100),
    desc_text TEXT,
    icon VARCHAR(50),
    category VARCHAR(50),
    color VARCHAR(50),
    glow VARCHAR(50),
    status VARCHAR(20) DEFAULT 'active',
    path VARCHAR(255),
    badge VARCHAR(20),
    rating VARCHAR(10),
    users VARCHAR(20),
    thumbnail VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)");

try {
    $pdo->exec("ALTER TABLE tools ADD COLUMN sort_order INT DEFAULT 0");
} catch (PDOException $e) {
    // Column might already exist, ignore
}

// Seed data tools jika kosong
$stmtToolsCount = $pdo->query("SELECT COUNT(*) FROM tools");
if ($stmtToolsCount->fetchColumn() == 0) {
    $toolsJson = '[{"id":"generator-surat-resmi","title":"Generator Surat Resmi","desc":"Aplikasi pintar untuk membuat dan memformat surat resmi secara otomatis dengan cepat dan mudah sesuai standar.","icon":"fa-envelope-open-text","category":"Manajemen","color":"from-blue-500 to-cyan-400","glow":"rgba(14, 165, 233, 0.25)","status":"active","path":"features/generator-surat-resmi/index.php","badge":"PREMIUM","rating":"4.7","users":"3.8k"},{"id":"generator-berita-acara","title":"Generator Berita Acara","desc":"Sistem pembuatan dokumen Berita Acara secara dinamis dan otomatis untuk keperluan serah terima atau rapat formal.","icon":"fa-file-signature","category":"Manajemen","color":"from-purple-500 to-indigo-600","glow":"rgba(139, 92, 246, 0.25)","status":"active","path":"features/generator-berita-acara/index.php","badge":"NEW","rating":"4.6","users":"2.6k"},{"id":"generator-watermark","title":"Generator Watermark","desc":"Alat praktis untuk menambahkan watermark atau stempel digital pada dokumen dan gambar Anda secara lokal di browser.","icon":"fa-stamp","category":"Desain","color":"from-emerald-500 to-teal-600","glow":"rgba(16, 185, 129, 0.25)","status":"active","path":"features/generator-watermark/index.php","badge":"NEW","rating":"4.5","users":"2.9k"},{"id":"invoice-generator","title":"Invoice Generator","desc":"Rancang faktur tagihan dan invoice profesional lengkap dengan penghitungan pajak dan diskon instan.","icon":"fa-file-invoice-dollar","category":"Produktivitas","color":"from-amber-500 to-orange-600","glow":"rgba(245, 158, 11, 0.25)","status":"active","path":"features/invoice-generator/index.php","badge":"NEW","rating":"4.9","users":"1.6k"},{"id":"carousel-cerdas","title":"Carousel Cerdas","desc":"Rancang slide carousel dinamis dan interaktif secara visual untuk mempercantik landing page Anda.","icon":"fa-images","category":"Desain","color":"from-rose-500 to-pink-600","glow":"rgba(244, 63, 94, 0.25)","status":"active","path":"features/carousel-cerdas/index.php","badge":"NEW","rating":"4.6","users":"2.5k"},{"id":"image-generator","title":"Image Generator","desc":"Konversi, kompres, dan modifikasi dimensi gambar Anda secara instan dengan pemrosesan 100% sisi klien.","icon":"fa-crop-simple","category":"Desain","color":"from-cyan-500 to-blue-600","glow":"rgba(6, 182, 212, 0.25)","status":"active","path":"features/image-generator/index.php","badge":"PREMIUM","rating":"4.6","users":"4.6k"},{"id":"pdfsuite-offline","title":"Pdf Suite","desc":"Kumpulan modul pemrosesan file PDF lengkap (Merge, Split, Rotate) yang berjalan aman tanpa server.","icon":"fa-file-pdf","category":"Utilitas","color":"from-yellow-500 to-amber-600","glow":"rgba(234, 179, 8, 0.25)","status":"active","path":"features/pdfsuite-offline/index.php","badge":"NEW","rating":"4.8","users":"2.1k"},{"id":"web-cover-proposal","title":"Web Cover Proposal","desc":"Buat Cover proposal lebih mudah dan profesional","icon":"fa-book","category":"Utilitas","color":"from-teal-400 to-emerald-600","glow":"rgba(20, 184, 166, 0.2)","status":"active","path":"features/web-cover-proposal/index.php","badge":"NEW","rating":"4.8","users":"4.8k"},{"id":"resume-cv-builder","title":"Resume & CV Builder","desc":"Buat curriculum vitae profesional ramah sistem ATS dengan template minimalis siap ekspor PDF.","icon":"fa-id-card","category":"Manajemen","color":"from-sky-400 to-blue-600","glow":"rgba(56, 189, 248, 0.2)","status":"active","path":"features/resume-cv-builder/index.php","badge":"NEW","rating":"4.9","users":"1.4k"},{"id":"web-15","title":"Generator Kwitansi","desc":"Buat bukti pembayaran atau kwitansi digital legal secara instan dengan tanda tangan siap cetak.","icon":"fa-receipt","category":"Produktivitas","color":"from-orange-400 to-amber-600","glow":"rgba(249, 115, 22, 0.2)","status":"active","path":"features/generator-kwitansi/index.php","badge":"PREMIUM","rating":"4.8","users":"5.3k"},{"id":"web-16","title":"Tanda Tangan Digital","desc":"Menggambar tanda tangan digital transparan beresolusi tinggi untuk dipasang di dokumen e-paper.","icon":"fa-signature","category":"Manajemen","color":"from-blue-600 to-indigo-800","glow":"rgba(37, 99, 235, 0.2)","status":"active","path":"features/tanda-tangan-digital/index.php","badge":"NEW","rating":"4.7","users":"4.2k"},{"id":"web-17","title":"Meme Generator","desc":"Rakit meme kocak dengan templat populer secara instan dan tambahkan teks kustom sesuka Anda.","icon":"fa-face-laugh-squint","category":"Desain","color":"from-yellow-400 to-orange-500","glow":"rgba(250, 204, 21, 0.2)","status":"active","path":"features/meme-generator/index.php","badge":"NEW","rating":"4.5","users":"2.7k"},{"id":"web-18","title":"Secure Password Gen","desc":"Hasilkan kata sandi dengan keamanan militer, kustomisasi simbol, angka, dan tingkat entropy sandi.","icon":"fa-key","category":"Utilitas","color":"from-red-500 to-rose-600","glow":"rgba(239, 68, 68, 0.2)","status":"active","path":"features/secure-password-gen/index.php","badge":"NEW","rating":"4.5","users":"5.8k"},{"id":"web-19","title":"JSON to CSV / Excel","desc":"Konverter format data terstruktur JSON menjadi file tabel Excel (XLSX) atau CSV dengan mudah.","icon":"fa-file-csv","category":"Utilitas","color":"from-emerald-600 to-green-800","glow":"rgba(5, 150, 105, 0.2)","status":"active","path":"features/json-to-csv/index.php","badge":"PREMIUM","rating":"4.7","users":"5.8k"},{"id":"web-20","title":"Color Palette Hub","desc":"Generator teori palet warna harmonis (analog, komplemen, triad) untuk karya seni atau web desain.","icon":"fa-palette","category":"Desain","color":"from-violet-500 to-fuchsia-600","glow":"rgba(139, 92, 246, 0.2)","status":"active","path":"features/color-palette-hub/index.php","badge":"NEW","rating":"4.9","users":"4.3k"},{"id":"web-21","title":"Barcode Generator","desc":"Buat kode batang (barcode) komersial EAN-13, EAN-8, atau Code 128 berkualitas cetak tajam.","icon":"fa-barcode","category":"Utilitas","color":"from-zinc-500 to-zinc-700","glow":"rgba(113, 113, 122, 0.2)","status":"active","path":"features/barcode-generator/index.php","badge":"NEW","rating":"4.9","users":"5.4k"},{"id":"web-22","title":"Dynamic Form Builder","desc":"Rancang formulir kuesioner atau survei kustom secara visual lalu ekspor kode HTML jadinya.","icon":"fa-wpforms","category":"Manajemen","color":"from-cyan-600 to-teal-700","glow":"rgba(8, 145, 178, 0.2)","status":"active","path":"features/dynamic-form-builder/index.php","badge":"NEW","rating":"4.8","users":"6.0k"},{"id":"web-23","title":"Device Mockup Creator","desc":"Sematkan screenshot aplikasi Anda ke bingkai laptop, macbook, atau iphone 3D mewah untuk visual portofolio.","icon":"fa-laptop-code","category":"Desain","color":"from-rose-600 to-purple-700","glow":"rgba(225, 29, 72, 0.2)","status":"active","path":"features/device-mockup-creator/index.php","badge":"NEW","rating":"5.0","users":"3.2k"},{"id":"web-24","title":"Regex Visualizer","desc":"Generator ekspresi reguler (Regex) visual beserta alat analisis kecocokan teks uji secara real-time.","icon":"fa-code","category":"Utilitas","color":"from-amber-600 to-red-600","glow":"rgba(217, 119, 6, 0.2)","status":"active","path":"features/regex-visualizer/index.php","badge":"PREMIUM","rating":"4.5","users":"2.1k"},{"id":"web-25","title":"QR Code Generator","desc":"Konversi tautan URL, teks, kontak, atau sandi Wi-Fi menjadi matriks QR Code instan berkualitas tinggi.","icon":"fa-qrcode","category":"Utilitas","color":"from-indigo-600 to-blue-600","glow":"rgba(79, 70, 229, 0.2)","status":"active","path":"features/qr-code-generator/index.php","badge":"NEW","rating":"5.0","users":"5.4k"},{"id":"web-26","title":"Text Formatter","desc":"Rapikan teks berantakan secara instan. Ubah ke kapital, huruf kecil, hapus spasi berlebih, atau perbaiki baris kosong dengan cepat.","icon":"fa-text-width","category":"Produktivitas","color":"from-amber-500 to-orange-600","glow":"rgba(245, 158, 11, 0.2)","status":"active","path":"features/text-formatter/index.php","badge":"NEW","rating":"4.9","users":"4.2k"},{"id":"web-27","title":"AI Background Remover","desc":"Hapus latar belakang foto dalam hitungan detik menggunakan kekuatan AI Photoroom yang sangat akurat.","icon":"fa-wand-magic-sparkles","category":"Utilitas","color":"from-pink-500 to-purple-600","glow":"rgba(236, 72, 153, 0.2)","status":"active","path":"features/remove-background/index.php","badge":"PREMIUM","rating":"4.7","users":"4.5k"},{"id":"web-28","title":"Image Compressor Pro","desc":"Kompres ukuran gambar JPG, PNG, atau WebP hingga 80% tanpa mengurangi kualitas visual menggunakan API Tinify.","icon":"fa-compress","category":"Utilitas","color":"from-blue-400 to-cyan-600","glow":"rgba(14, 165, 233, 0.2)","status":"active","path":"features/image-compressor/index.php","badge":"NEW","rating":"4.7","users":"5.7k"},{"id":"web-29","title":"Image to Text (OCR)","desc":"Ekstrak teks dari dokumen pindaian atau screenshot secara instan menggunakan mesin Optical Character Recognition.","icon":"fa-file-signature","category":"Produktivitas","color":"from-purple-500 to-indigo-600","glow":"rgba(139, 92, 246, 0.2)","status":"active","path":"features/image-to-text/index.php","badge":"NEW","rating":"4.8","users":"4.4k"},{"id":"web-30","title":"Generator Surat Lamaran","desc":"Buat Surat Lamaran Kerja secara otomatis dengan format standar HRD, lengkap dengan fitur Export ke PDF & Word.","icon":"fa-envelope-open-text","category":"Produktivitas","color":"from-green-500 to-emerald-600","glow":"rgba(16, 185, 129, 0.2)","status":"active","path":"features/generator-surat-lamaran/index.php","badge":"NEW","rating":"4.5","users":"5.9k"},{"id":"web-31","title":"Pembuat Stiker Kontur","desc":"Secara otomatis menambahkan garis tepi (outline) / kontur putih atau warna lain di sekitar gambar dengan latar transparan.","icon":"fa-circle-nodes","category":"Desain","color":"from-indigo-500 to-purple-600","glow":"rgba(99, 102, 241, 0.2)","status":"active","path":"features/stiker-kontur/index.php","badge":"NEW","rating":"4.7","users":"2.5k"},{"id":"web-32","title":"Generator Foto Produk","desc":"Ubah latar belakang foto produk Anda secara instan menggunakan AI Photoroom dengan hanya mengetikkan instruksi suasana yang diinginkan.","icon":"fa-camera-retro","category":"Desain","color":"from-orange-500 to-amber-600","glow":"rgba(249, 115, 22, 0.2)","status":"active","path":"features/generator-foto-produk/index.php","badge":"NEW","rating":"4.7","users":"4.6k"},{"id":"web-33","title":"AI Expand Gambar","desc":"Perluas gambar Anda dengan AI. Teknologi outpainting cerdas dari Photoroom akan mengisi kekosongan di sekitar gambar Anda secara otomatis.","icon":"fa-arrows-up-down-left-right","category":"Desain","color":"from-fuchsia-500 to-pink-600","glow":"rgba(217, 70, 239, 0.2)","status":"active","path":"features/ai-expand/index.php","badge":"PREMIUM","rating":"5.0","users":"3.0k"},{"id":"image-to-prompt","title":"Image to Prompt (AI)","desc":"Unggah gambar untuk dianalisis oleh AI Gemini Vision dan diekstrak menjadi teks prompt deskriptif yang sangat detail.","icon":"fa-image-portrait","category":"Utilitas","color":"from-purple-500 to-fuchsia-600","glow":"rgba(192, 38, 211, 0.2)","status":"active","path":"features/image-to-prompt/index.php","badge":"NEW","rating":"4.6","users":"4.7k"},{"id":"icon-generator","title":"Lucide Icon Generator","desc":"Cari, sesuaikan warna, ukuran, dan ketebalan garis dari 1000+ ikon vektor modern untuk UI Anda secara gratis.","icon":"fa-icons","category":"Desain","color":"from-fuchsia-500 to-purple-600","glow":"rgba(217, 70, 239, 0.2)","status":"active","path":"features/icon-generator/index.php","badge":"NEW","rating":"5.0","users":"1.1k"},{"id":"background-generator","title":"Background Generator","desc":"Cari dan unduh jutaan gambar latar belakang beresolusi tinggi secara gratis yang ditenagai oleh API Unsplash.","icon":"fa-mountain-sun","category":"Desain","color":"from-green-500 to-emerald-600","glow":"rgba(16, 185, 129, 0.2)","status":"active","path":"features/background-generator/index.php","badge":"NEW","rating":"5.0","users":"2.4k"},{"id":"ornament-generator","title":"Ornament Generator","desc":"Cari grafis ornamen, ilustrasi, dan desain pola khusus yang indah dengan sangat cepat, didukung oleh API Pixabay.","icon":"fa-leaf","category":"Desain","color":"from-orange-500 to-red-600","glow":"rgba(249, 115, 22, 0.2)","status":"active","path":"features/ornament-generator/index.php","badge":"NEW","rating":"4.9","users":"1.2k"},{"id":"pas-foto-generator","title":"Pas Foto Generator","desc":"Generator cetak pas foto otomatis hemat kertas dengan fitur auto-fit untuk ukuran 2x3, 3x4, dan 4x6.","icon":"fa-camera-retro","category":"Utilitas","color":"from-emerald-500 to-teal-600","glow":"rgba(16, 185, 129, 0.2)","status":"active","path":"features/pas-foto-generator/index.php","badge":"NEW","rating":"5.0","users":"0k"},{"id":"polaroid-generator","title":"Generator Foto Polaroid","desc":"Upload banyak foto sekaligus, tambah caption dengan font tulisan tangan, lalu generate layout polaroid siap cetak.","icon":"fa-image","category":"Desain","color":"from-blue-500 to-indigo-600","glow":"rgba(59, 130, 246, 0.2)","status":"active","path":"features/polaroid-generator/index.php","badge":"NEW","rating":"5.0","users":"0k"},{"id":"sticker-layout-generator","title":"Layout Stiker Otomatis","desc":"Susun stiker ke ukuran cetak A3/A4 secara otomatis dengan cepat, mudah, dan hemat bahan cetak.","icon":"fa-layer-group","category":"Desain","color":"from-teal-500 to-emerald-600","glow":"rgba(20, 184, 166, 0.2)","status":"active","path":"features/sticker-layout-generator/index.php","badge":"NEW","rating":"5.0","users":"0k"},{"id":"generator-label-undangan","title":"Generator Label Undangan","desc":"Generator otomatis cetak label nama Tom & Jerry 103 dan 121 langsung dari file Excel/CSV.","icon":"fa-file-excel","category":"Utilitas","color":"from-green-500 to-emerald-600","glow":"rgba(16, 185, 129, 0.2)","status":"active","path":"features/generator-label-undangan/index.php","badge":"NEW","rating":"5.0","users":"0k"},{"id":"generator-cetak-foto","title":"Cetak Foto Seri R","desc":"Auto-Nesting Media Checker untuk mencetak Pas Foto & Poster berbagai ukuran seri R secara presisi.","icon":"fa-camera-retro","category":"Desain","color":"from-sky-500 to-blue-600","glow":"rgba(14, 165, 233, 0.2)","status":"active","path":"features/generator-cetak-foto/index.php","badge":"NEW","rating":"5.0","users":"0k"},{"id":"stamp-generator","title":"StampGen Pro","desc":"Generator stempel presisi skala milimeter dengan fitur teks melingkar dan ekspor Master Film solid K-100 untuk produksi afdruk.","icon":"fa-stamp","category":"Utilitas","color":"from-indigo-600 to-purple-600","glow":"rgba(79, 70, 229, 0.2)","status":"active","path":"features/stamp-generator/index.php","badge":"NEW","rating":"5.0","users":"0k"}]';
    $toolsArray = json_decode($toolsJson, true);
    $stmtInsertTool = $pdo->prepare("INSERT INTO tools (id, title, desc_text, icon, category, color, glow, status, path, badge, rating, users) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
    foreach ($toolsArray as $t) {
        $stmtInsertTool->execute([$t['id'], $t['title'], $t['desc'], $t['icon'], $t['category'], $t['color'], $t['glow'], $t['status'], $t['path'], $t['badge'], $t['rating'], $t['users']]);
    }
}

// Seed data jika tabel kosong
$stmtTplCount = $pdo->query("SELECT COUNT(*) FROM templates");
if ($stmtTplCount->fetchColumn() == 0) {
    $seed = "
    INSERT INTO templates (id, title, desc_text, icon, category, color, glow, badge, rating, users, driveUrl) VALUES
    ('tpl-spanduk-promo','Spanduk Promo Toko','Template spanduk promo ukuran 3x1 meter, siap cetak untuk toko atau minimarket. Format vektor kualitas tinggi.','fa-rectangle-ad','Spanduk','from-blue-500 to-cyan-400','rgba(14, 165, 233, 0.25)','NEW','4.8','2.1k','https://drive.google.com/'),
    ('tpl-kartu-nama-corp','Kartu Nama Corporate','Template kartu nama elegan untuk karyawan perusahaan. Dilengkapi garis potong dan bleed siap mesin potong.','fa-address-card','Kartu Nama','from-emerald-500 to-teal-600','rgba(16, 185, 129, 0.25)','FREE','4.9','5.2k','https://drive.google.com/'),
    ('tpl-brosur-lipat3','Brosur Lipat 3 (A4)','Template brosur trifold ukuran A4 bolak-balik. Cocok untuk profil perusahaan atau promosi produk.','fa-map-fold','Brosur','from-purple-500 to-indigo-600','rgba(139, 92, 246, 0.25)','PREMIUM','4.7','3.5k','https://drive.google.com/'),
    ('tpl-id-card-panitia','ID Card Panitia Event','Template kartu panitia lengkap dengan lanyard mockup. Ukuran standar B4 / B2 portrait.','fa-id-badge','Lainnya','from-amber-500 to-orange-600','rgba(245, 158, 11, 0.25)','NEW','4.6','1.8k','https://drive.google.com/'),
    ('tpl-stiker-label','Stiker Label Pengiriman','Template stiker pengiriman olshop (A6). Siap cetak thermal atau printer biasa.','fa-tags','Lainnya','from-rose-500 to-pink-600','rgba(244, 63, 94, 0.25)','FREE','4.9','6.4k','https://drive.google.com/'),
    ('tpl-sertifikat','Sertifikat Penghargaan','Template sertifikat berbingkai klasik dengan ornamen emas untuk penghargaan atau seminar.','fa-certificate','Lainnya','from-yellow-500 to-amber-600','rgba(234, 179, 8, 0.25)','PREMIUM','4.8','2.9k','https://drive.google.com/')
    ";
    $pdo->exec($seed);
}

// Proses Hapus Pengguna
if (isset($_GET['delete'])) {
    $id = (int)$_GET['delete'];
    if ($id !== $_SESSION['user_id']) { 
        $stmt = $pdo->prepare("DELETE FROM users WHERE id = ? AND role != 'admin'");
        if ($stmt->execute([$id])) {
            $message = "<div class='p-3 bg-green-100 text-green-700 rounded-lg mb-4 shadow-sm border border-green-200'>Pengguna berhasil dihapus.</div>";
        }
    }
}

// POST Requests
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action'])) {
    
    // 1. Tambah Pengguna
    if ($_POST['action'] === 'add_user') {
        $email = trim($_POST['email']);
        $password = trim($_POST['password']);
        $plan = isset($_POST['plan']) ? $_POST['plan'] : 'basic';
        $expired_at = !empty($_POST['expired_at']) ? $_POST['expired_at'] : null;
        $notes = trim($_POST['notes']);

        if (!empty($email) && !empty($password)) {
            try {
                $hash = password_hash($password, PASSWORD_DEFAULT);
                $stmt = $pdo->prepare("INSERT INTO users (email, password, role, plan, expired_at, notes) VALUES (?, ?, 'user', ?, ?, ?)");
                $stmt->execute([$email, $hash, $plan, $expired_at, $notes]);
                $message = "<div class='p-3 bg-green-100 text-green-700 rounded-lg mb-4 shadow-sm border border-green-200'>Pengguna baru berhasil ditambahkan!</div>";
            } catch (PDOException $e) {
                $message = "<div class='p-3 bg-red-100 text-red-700 rounded-lg mb-4 shadow-sm border border-red-200'>Gagal menambah pengguna (Email mungkin sudah terdaftar).</div>";
            }
        }
    }

    // 2. Edit Pengguna
    if ($_POST['action'] === 'edit_user') {
        $user_id = (int)$_POST['user_id'];
        $status = $_POST['status'];
        $plan = isset($_POST['plan']) ? $_POST['plan'] : 'basic';
        $expired_at = !empty($_POST['expired_at']) ? $_POST['expired_at'] : null;
        $notes = trim($_POST['notes']);
        $new_password = trim($_POST['new_password']);

        if ($user_id !== $_SESSION['user_id']) { // Jangan edit diri sendiri via form ini
            if (!empty($new_password)) {
                $hash = password_hash($new_password, PASSWORD_DEFAULT);
                $stmt = $pdo->prepare("UPDATE users SET status = ?, plan = ?, expired_at = ?, notes = ?, password = ? WHERE id = ?");
                $stmt->execute([$status, $plan, $expired_at, $notes, $hash, $user_id]);
                $message = "<div class='p-3 bg-green-100 text-green-700 rounded-lg mb-4 shadow-sm border border-green-200'>Data klien dan password berhasil diperbarui!</div>";
            } else {
                $stmt = $pdo->prepare("UPDATE users SET status = ?, plan = ?, expired_at = ?, notes = ? WHERE id = ?");
                $stmt->execute([$status, $plan, $expired_at, $notes, $user_id]);
                $message = "<div class='p-3 bg-green-100 text-green-700 rounded-lg mb-4 shadow-sm border border-green-200'>Data klien berhasil diperbarui!</div>";
            }
        }
    }

    // 3. Ganti Password Admin
    if ($_POST['action'] === 'change_admin_password') {
        $activeTab = 'settings';
        $current_pass = $_POST['current_password'];
        $new_pass = $_POST['new_password'];
        $confirm_pass = $_POST['confirm_password'];

        if ($new_pass === $confirm_pass) {
            // Verifikasi password saat ini
            $stmt = $pdo->prepare("SELECT password FROM users WHERE id = ?");
            $stmt->execute([$_SESSION['user_id']]);
            $admin = $stmt->fetch();

            if ($admin && password_verify($current_pass, $admin['password'])) {
                $hash = password_hash($new_pass, PASSWORD_DEFAULT);
                $update = $pdo->prepare("UPDATE users SET password = ? WHERE id = ?");
                $update->execute([$hash, $_SESSION['user_id']]);
                $message = "<div class='p-3 bg-green-100 text-green-700 rounded-lg mb-4 shadow-sm border border-green-200'>Password admin berhasil diperbarui!</div>";
            } else {
                $message = "<div class='p-3 bg-red-100 text-red-700 rounded-lg mb-4 shadow-sm border border-red-200'>Password lama tidak cocok.</div>";
            }
        } else {
            $message = "<div class='p-3 bg-red-100 text-red-700 rounded-lg mb-4 shadow-sm border border-red-200'>Konfirmasi password baru tidak cocok.</div>";
        }
    }
    // 4. API Keys Actions
    if ($_POST['action'] === 'add_key') {
        $activeTab = 'api_keys';
        $service = $_POST['service_name'];
        $keys_input = trim($_POST['api_keys_list']);
        $keys = explode("\n", $keys_input);
        $count = 0;
        $stmtKey = $pdo->prepare("INSERT IGNORE INTO api_keys (service_name, api_key, status) VALUES (?, ?, 'active')");
        foreach ($keys as $k) {
            $k = trim($k);
            if (!empty($k)) {
                $stmtKey->execute([$service, $k]);
                if ($stmtKey->rowCount() > 0) $count++;
            }
        }
        $message = "<div class='p-3 bg-green-100 text-green-700 rounded-lg mb-4 shadow-sm border border-green-200'>Berhasil menambahkan $count API Key baru.</div>";
    }
    if ($_POST['action'] === 'delete_key') {
        $activeTab = 'api_keys';
        $stmtKey = $pdo->prepare("DELETE FROM api_keys WHERE id = ?");
        $stmtKey->execute([(int)$_POST['id']]);
        $message = "<div class='p-3 bg-red-100 text-red-700 rounded-lg mb-4 shadow-sm border border-red-200'>API Key berhasil dihapus.</div>";
    }
    if ($_POST['action'] === 'reset_key') {
        $activeTab = 'api_keys';
        $stmtKey = $pdo->prepare("UPDATE api_keys SET status = 'active' WHERE id = ?");
        $stmtKey->execute([(int)$_POST['id']]);
        $message = "<div class='p-3 bg-blue-100 text-blue-700 rounded-lg mb-4 shadow-sm border border-blue-200'>Status API Key di-reset menjadi Active.</div>";
    }

    // 5. Template Actions
    if ($_POST['action'] === 'add_template' || $_POST['action'] === 'edit_template') {
        $activeTab = 'templates';
        
        $thumbnail_path = null;
        $upload_ok = true;
        if (isset($_FILES['thumbnail']) && $_FILES['thumbnail']['error'] === UPLOAD_ERR_OK) {
            $allowed_mimes = ['image/jpeg', 'image/png', 'image/webp'];
            $file_mime = mime_content_type($_FILES['thumbnail']['tmp_name']);
            if (in_array($file_mime, $allowed_mimes)) {
                $uploadDir = __DIR__ . '/../uploads/templates/';
                if (!is_dir($uploadDir)) mkdir($uploadDir, 0777, true);
                $ext = pathinfo($_FILES['thumbnail']['name'], PATHINFO_EXTENSION);
                $filename = 'tpl_' . time() . '_' . uniqid() . '.' . $ext;
                if (move_uploaded_file($_FILES['thumbnail']['tmp_name'], $uploadDir . $filename)) {
                    $thumbnail_path = 'uploads/templates/' . $filename;
                }
            } else {
                $upload_ok = false;
                $message = "<div class='p-3 bg-red-100 text-red-700 rounded-lg mb-4 shadow-sm border border-red-200'>Gagal: File thumbnail harus berupa gambar (JPG, PNG, WEBP).</div>";
            }
        }

        if ($upload_ok) {
            if ($_POST['action'] === 'add_template') {
                $id = 'tpl-' . strtolower(preg_replace('/[^a-zA-Z0-9]+/', '-', trim($_POST['title'])));
                $stmt = $pdo->prepare("INSERT INTO templates (id, title, desc_text, icon, category, color, glow, badge, rating, users, driveUrl, thumbnail) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
                $stmt->execute([$id, $_POST['title'], $_POST['desc_text'], $_POST['icon'], $_POST['category'], $_POST['color'], '', $_POST['badge'] ?? 'NEW', '4.8', '1.2k', $_POST['driveUrl'], $thumbnail_path]);
                $message = "<div class='p-3 bg-green-100 text-green-700 rounded-lg mb-4 shadow-sm border border-green-200'>Template baru berhasil ditambahkan!</div>";
            } else {
                // edit_template
                if ($thumbnail_path) {
                    $stmt_old = $pdo->prepare("SELECT thumbnail FROM templates WHERE id = ?");
                    $stmt_old->execute([$_POST['id']]);
                    $old_tpl = $stmt_old->fetch();
                    if ($old_tpl && $old_tpl['thumbnail']) {
                        $old_file = __DIR__ . '/../' . $old_tpl['thumbnail'];
                        if (file_exists($old_file)) {
                            unlink($old_file);
                        }
                    }
                    $stmt = $pdo->prepare("UPDATE templates SET title=?, desc_text=?, icon=?, category=?, color=?, badge=?, driveUrl=?, thumbnail=? WHERE id=?");
                    $stmt->execute([$_POST['title'], $_POST['desc_text'], $_POST['icon'], $_POST['category'], $_POST['color'], $_POST['badge'] ?? 'NEW', $_POST['driveUrl'], $thumbnail_path, $_POST['id']]);
                } else {
                    $stmt = $pdo->prepare("UPDATE templates SET title=?, desc_text=?, icon=?, category=?, color=?, badge=?, driveUrl=? WHERE id=?");
                    $stmt->execute([$_POST['title'], $_POST['desc_text'], $_POST['icon'], $_POST['category'], $_POST['color'], $_POST['badge'] ?? 'NEW', $_POST['driveUrl'], $_POST['id']]);
                }
                $message = "<div class='p-3 bg-green-100 text-green-700 rounded-lg mb-4 shadow-sm border border-green-200'>Template berhasil diperbarui!</div>";
            }
        }
    }
    if ($_POST['action'] === 'delete_template') {
        $activeTab = 'templates';
        $stmt_old = $pdo->prepare("SELECT thumbnail FROM templates WHERE id = ?");
        $stmt_old->execute([$_POST['id']]);
        $old_tpl = $stmt_old->fetch();
        if ($old_tpl && $old_tpl['thumbnail']) {
            $old_file = __DIR__ . '/../' . $old_tpl['thumbnail'];
            if (file_exists($old_file)) {
                unlink($old_file);
            }
        }
        $stmt = $pdo->prepare("DELETE FROM templates WHERE id = ?");
        $stmt->execute([$_POST['id']]);
        $message = "<div class='p-3 bg-red-100 text-red-700 rounded-lg mb-4 shadow-sm border border-red-200'>Template beserta gambarnya berhasil dihapus.</div>";
    }

    // 6. Tools Actions
    if ($_POST['action'] === 'add_tool' || $_POST['action'] === 'edit_tool') {
        $activeTab = 'tools';
        
        $thumbnail_path = null;
        $upload_ok = true;
        if (isset($_FILES['thumbnail']) && $_FILES['thumbnail']['error'] === UPLOAD_ERR_OK) {
            $allowed_mimes = ['image/jpeg', 'image/png', 'image/webp'];
            $file_mime = mime_content_type($_FILES['thumbnail']['tmp_name']);
            if (in_array($file_mime, $allowed_mimes)) {
                $uploadDir = __DIR__ . '/../uploads/tools/';
                if (!is_dir($uploadDir)) mkdir($uploadDir, 0777, true);
                $ext = pathinfo($_FILES['thumbnail']['name'], PATHINFO_EXTENSION);
                $filename = 'tool_' . time() . '_' . uniqid() . '.' . $ext;
                if (move_uploaded_file($_FILES['thumbnail']['tmp_name'], $uploadDir . $filename)) {
                    $thumbnail_path = 'uploads/tools/' . $filename;
                }
            } else {
                $upload_ok = false;
                $message = "<div class='p-3 bg-red-100 text-red-700 rounded-lg mb-4 shadow-sm border border-red-200'>Gagal: File thumbnail harus berupa gambar (JPG, PNG, WEBP).</div>";
            }
        }

        if ($upload_ok) {
            $sort_order = isset($_POST['sort_order']) ? (int)$_POST['sort_order'] : 0;
            
            if ($_POST['action'] === 'add_tool') {
                $id = 'tool-' . strtolower(preg_replace('/[^a-zA-Z0-9]+/', '-', trim($_POST['title'])));
                $stmt = $pdo->prepare("INSERT INTO tools (id, title, desc_text, icon, category, color, glow, badge, rating, users, path, status, thumbnail, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
                $stmt->execute([$id, $_POST['title'], $_POST['desc_text'], $_POST['icon'], $_POST['category'], $_POST['color'] ?? 'from-blue-500 to-cyan-400', 'rgba(14, 165, 233, 0.2)', $_POST['badge'] ?? 'NEW', '5.0', '0k', $_POST['path'], $_POST['status'], $thumbnail_path, $sort_order]);
                $message = "<div class='p-3 bg-green-100 text-green-700 rounded-lg mb-4 shadow-sm border border-green-200'>Tool baru berhasil ditambahkan!</div>";
            } else {
                // edit_tool
                if ($thumbnail_path) {
                    $stmt_old = $pdo->prepare("SELECT thumbnail FROM tools WHERE id = ?");
                    $stmt_old->execute([$_POST['id']]);
                    $old_tool = $stmt_old->fetch();
                    if ($old_tool && $old_tool['thumbnail']) {
                        $old_file = __DIR__ . '/../' . $old_tool['thumbnail'];
                        if (file_exists($old_file)) {
                            unlink($old_file);
                        }
                    }
                    $stmt = $pdo->prepare("UPDATE tools SET title=?, desc_text=?, icon=?, category=?, color=?, badge=?, path=?, status=?, thumbnail=?, sort_order=? WHERE id=?");
                    $stmt->execute([$_POST['title'], $_POST['desc_text'], $_POST['icon'], $_POST['category'], $_POST['color'] ?? 'from-blue-500 to-cyan-400', $_POST['badge'] ?? 'NEW', $_POST['path'], $_POST['status'], $thumbnail_path, $sort_order, $_POST['id']]);
                } else {
                    $stmt = $pdo->prepare("UPDATE tools SET title=?, desc_text=?, icon=?, category=?, color=?, badge=?, path=?, status=?, sort_order=? WHERE id=?");
                    $stmt->execute([$_POST['title'], $_POST['desc_text'], $_POST['icon'], $_POST['category'], $_POST['color'] ?? 'from-blue-500 to-cyan-400', $_POST['badge'] ?? 'NEW', $_POST['path'], $_POST['status'], $sort_order, $_POST['id']]);
                }
                $message = "<div class='p-3 bg-green-100 text-green-700 rounded-lg mb-4 shadow-sm border border-green-200'>Tool berhasil diperbarui!</div>";
            }
        }
    }
    if ($_POST['action'] === 'delete_tool') {
        $activeTab = 'tools';
        $stmt_old = $pdo->prepare("SELECT thumbnail FROM tools WHERE id = ?");
        $stmt_old->execute([$_POST['id']]);
        $old_tool = $stmt_old->fetch();
        if ($old_tool && $old_tool['thumbnail']) {
            $old_file = __DIR__ . '/../' . $old_tool['thumbnail'];
            if (file_exists($old_file)) {
                unlink($old_file);
            }
        }
        $stmt = $pdo->prepare("DELETE FROM tools WHERE id = ?");
        $stmt->execute([$_POST['id']]);
        $message = "<div class='p-3 bg-red-100 text-red-700 rounded-lg mb-4 shadow-sm border border-red-200'>Tool beserta gambarnya berhasil dihapus.</div>";
    }

    // 7. Toggle Template Center
    if ($_POST['action'] === 'toggle_template_center') {
        $activeTab = 'templates';
        $new_val = $_POST['is_active'] === '1' ? '1' : '0';
        $stmt = $pdo->prepare("UPDATE settings SET key_value = ? WHERE key_name = 'template_center_active'");
        $stmt->execute([$new_val]);
        $message = "<div class='p-3 bg-green-100 text-green-700 rounded-lg mb-4 shadow-sm border border-green-200'>Status Template Center berhasil diperbarui.</div>";
    }

    // 9. Tambah Notifikasi
    if ($_POST['action'] === 'add_notification') {
        $activeTab = 'notifications';
        $title = trim($_POST['title']);
        $message_text = trim($_POST['message']);
        $type = $_POST['type'] ?? 'info';
        $link = trim($_POST['link']);

        if (!empty($title) && !empty($message_text)) {
            $stmt = $pdo->prepare("INSERT INTO notifications (title, message, link, type) VALUES (?, ?, ?, ?)");
            $stmt->execute([$title, $message_text, $link, $type]);
            $message = "<div class='p-3 bg-green-100 text-green-700 rounded-lg mb-4 shadow-sm border border-green-200'>Notifikasi berhasil dikirim ke semua pengguna!</div>";
        }
    }

    // 10. Hapus Notifikasi
    if ($_POST['action'] === 'delete_notification') {
        $activeTab = 'notifications';
        $stmt = $pdo->prepare("DELETE FROM notifications WHERE id = ?");
        $stmt->execute([(int)$_POST['id']]);
        $message = "<div class='p-3 bg-red-100 text-red-700 rounded-lg mb-4 shadow-sm border border-red-200'>Notifikasi berhasil dihapus.</div>";
    }
}

// Setup table settings & get setting
$pdo->exec("CREATE TABLE IF NOT EXISTS settings (key_name VARCHAR(50) PRIMARY KEY, key_value TEXT)");
$pdo->exec("INSERT IGNORE INTO settings (key_name, key_value) VALUES ('template_center_active', '0')");

$stmtSet = $pdo->query("SELECT key_value FROM settings WHERE key_name = 'template_center_active'");
$templateCenterActive = $stmtSet->fetchColumn();

// Ambil daftar pengguna
$stmt = $pdo->query("SELECT id, email, role, status, plan, expired_at, notes, last_login, created_at FROM users ORDER BY id DESC");
$users = $stmt->fetchAll();

// Ambil daftar API Keys
$stmtKeys = $pdo->query("SELECT * FROM api_keys ORDER BY status ASC, created_at DESC");
$apiKeys = $stmtKeys->fetchAll(PDO::FETCH_ASSOC);

// Ambil daftar Template
$stmtTpl = $pdo->query("SELECT * FROM templates ORDER BY created_at DESC");
$adminTemplates = $stmtTpl->fetchAll(PDO::FETCH_ASSOC);

// Ambil daftar Tools
$stmtTools = $pdo->query("SELECT * FROM tools ORDER BY CASE WHEN sort_order = 0 THEN 9999 ELSE sort_order END ASC, created_at ASC");
$adminTools = $stmtTools->fetchAll(PDO::FETCH_ASSOC);

// Ambil daftar Notifikasi
try {
    $stmtNotif = $pdo->query("SELECT * FROM notifications ORDER BY created_at DESC");
    $adminNotifications = $stmtNotif->fetchAll(PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    $adminNotifications = [];
}

$stats = $pdo->query("SELECT status, COUNT(*) as count FROM api_keys GROUP BY status")->fetchAll(PDO::FETCH_KEY_PAIR);
$activeCount = isset($stats['active']) ? $stats['active'] : 0;
$exhaustedCount = isset($stats['exhausted']) ? $stats['exhausted'] : 0;
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Dashboard - 1ClickEcosystem</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        body { 
            font-family: 'Inter', sans-serif; 
            background-color: #f8fafc;
            color: #0f172a;
        }
        /* Scrollbar styling */
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

        .sidebar-item-active { 
            background-color: #eff6ff; 
            color: #2563eb; 
            font-weight: 600; 
            border-left: 4px solid #3b82f6;
        }
        .sidebar-item-inactive { 
            color: #64748b; 
            border-left: 4px solid transparent;
        }
        .sidebar-item-inactive:hover { 
            background-color: #f8fafc; 
            color: #0f172a; 
        }

        /* DataTables Tailwind Override */
        table.dataTable { border-bottom: none !important; margin-top: 1rem !important; margin-bottom: 1rem !important; }
        table.dataTable.no-footer { border-bottom: none !important; }
        table.dataTable thead th, table.dataTable thead td { border-bottom: 1px solid #f3f4f6 !important; padding: 1rem 1.5rem !important; background-color: rgba(249, 250, 251, 0.5); }
        table.dataTable tbody td { padding: 1rem 1.5rem !important; border-bottom: 1px solid #f3f4f6 !important; }
        .dataTables_wrapper .dataTables_length select { border: 1px solid #e2e8f0; background-color: #f8fafc; border-radius: 0.75rem; padding: 0.35rem 1.5rem 0.35rem 0.75rem; outline: none; font-size: 0.875rem; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); transition: all 0.2s; }
        .dataTables_wrapper .dataTables_length select:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2); background-color: #ffffff; }
        .dataTables_wrapper .dataTables_filter input { border: 1px solid #e2e8f0; background-color: #f8fafc; border-radius: 0.75rem; padding: 0.4rem 1rem; margin-left: 0.5rem; outline: none; font-size: 0.875rem; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); transition: all 0.2s; }
        .dataTables_wrapper .dataTables_filter input:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2); background-color: #ffffff; }
        .dataTables_wrapper .dataTables_length, .dataTables_wrapper .dataTables_filter { margin-bottom: 0.5rem; color: #6b7280; font-size: 0.875rem; font-weight: 500; }
        .dataTables_wrapper .dataTables_info { color: #6b7280; font-size: 0.875rem; padding-top: 1.25rem; font-weight: 500; }
        .dataTables_wrapper .dataTables_paginate { padding-top: 1rem; font-size: 0.875rem; }
        .dataTables_wrapper .dataTables_paginate .paginate_button { border-radius: 0.5rem !important; padding: 0.35rem 0.75rem !important; margin: 0 0.125rem !important; border: 1px solid transparent !important; color: #4b5563 !important; transition: all 0.2s; }
        .dataTables_wrapper .dataTables_paginate .paginate_button:hover { background: #f8fafc !important; border: 1px solid #e5e7eb !important; color: #111827 !important; }
        .dataTables_wrapper .dataTables_paginate .paginate_button.current, .dataTables_wrapper .dataTables_paginate .paginate_button.current:hover { background: #eff6ff !important; border: 1px solid #bfdbfe !important; color: #1d4ed8 !important; font-weight: 600; box-shadow: 0 1px 2px rgba(59, 130, 246, 0.1); }
    </style>
</head>
<body class="bg-white flex h-screen overflow-hidden">

    <!-- SIDEBAR -->
    <aside id="admin-sidebar" class="w-64 border-r border-slate-200 bg-white flex-shrink-0 flex flex-col hidden lg:flex z-20 transition-all duration-300">
        <!-- Logo Area -->
        <a href="../dashboard" target="_blank" title="Buka Halaman Tools" class="h-16 flex items-center px-6 border-b border-transparent mt-4 mb-2 group cursor-pointer overflow-hidden">
            <div class="w-8 h-8 bg-slate-900 rounded-lg flex shrink-0 items-center justify-center text-white mr-3">
                <i class="fa-solid fa-print"></i>
            </div>
            <div class="sidebar-text whitespace-nowrap transition-opacity duration-200">
                <h2 class="font-bold text-slate-900 leading-tight">CetakPro</h2>
                <p class="text-[0.65rem] text-slate-500">Admin Panel</p>
            </div>
        </a>

        <!-- Navigation -->
        <nav class="flex-1 overflow-y-auto py-4 space-y-1 overflow-x-hidden">
            <button onclick="switchTab('dashboard')" id="nav-dashboard" class="w-full flex items-center px-6 py-3 text-sm font-medium transition-colors <?php echo $activeTab === 'dashboard' ? 'sidebar-item-active' : 'sidebar-item-inactive'; ?>">
                <i class="fa-solid fa-chart-pie w-5 shrink-0 mr-3"></i>
                <span class="sidebar-text whitespace-nowrap transition-opacity duration-200">Dashboard</span>
            </button>
            <button onclick="switchTab('clients')" id="nav-clients" class="w-full flex items-center px-6 py-3 text-sm font-medium transition-colors <?php echo $activeTab === 'clients' ? 'sidebar-item-active' : 'sidebar-item-inactive'; ?>">
                <i class="fa-solid fa-users w-5 shrink-0 mr-3"></i>
                <span class="sidebar-text whitespace-nowrap transition-opacity duration-200">Kelola Klien</span>
            </button>
            <button onclick="switchTab('api_keys')" id="nav-api_keys" class="w-full flex items-center px-6 py-3 text-sm font-medium transition-colors <?php echo $activeTab === 'api_keys' ? 'sidebar-item-active' : 'sidebar-item-inactive'; ?>">
                <i class="fa-solid fa-key w-5 shrink-0 mr-3"></i>
                <span class="sidebar-text whitespace-nowrap transition-opacity duration-200">API Key Manager</span>
            </button>
            <button onclick="switchTab('templates')" id="nav-templates" class="w-full flex items-center px-6 py-3 text-sm font-medium transition-colors <?php echo $activeTab === 'templates' ? 'sidebar-item-active' : 'sidebar-item-inactive'; ?>">
                <i class="fa-solid fa-layer-group w-5 shrink-0 mr-3"></i>
                <span class="sidebar-text whitespace-nowrap transition-opacity duration-200">Kelola Template</span>
            </button>
            <button onclick="switchTab('tools')" id="nav-tools" class="w-full flex items-center px-6 py-3 text-sm font-medium transition-colors <?php echo $activeTab === 'tools' ? 'sidebar-item-active' : 'sidebar-item-inactive'; ?>">
                <i class="fa-solid fa-screwdriver-wrench w-5 shrink-0 mr-3"></i>
                <span class="sidebar-text whitespace-nowrap transition-opacity duration-200">Kelola Tools</span>
            </button>
            <button onclick="switchTab('notifications')" id="nav-notifications" class="w-full flex items-center px-6 py-3 text-sm font-medium transition-colors <?php echo $activeTab === 'notifications' ? 'sidebar-item-active' : 'sidebar-item-inactive'; ?>">
                <i class="fa-solid fa-bell w-5 shrink-0 mr-3"></i>
                <span class="sidebar-text whitespace-nowrap transition-opacity duration-200">Kelola Notifikasi</span>
            </button>
        </nav>


    </aside>

    <!-- MAIN CONTENT -->
    <div class="flex-1 flex flex-col min-w-0 bg-slate-50 overflow-hidden">
        
        <!-- Header Panel -->
        <header class="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 flex-shrink-0 z-10">
            <div class="flex items-center gap-4">
                <button onclick="toggleSidebar()" class="text-slate-400 hover:text-indigo-600 transition-colors hidden lg:block" title="Toggle Sidebar">
                    <i class="fa-solid fa-bars text-xl"></i>
                </button>
                <h1 class="text-lg font-bold text-slate-800" id="page-title">
                    <?php 
                    $titles = [
                        'dashboard' => 'Dashboard Overview',
                        'clients' => 'Manajemen Klien',
                        'api_keys' => 'API Key Manager',
                        'templates' => 'Kelola Template',
                        'tools' => 'Manajemen Tools',
                        'settings' => 'Pengaturan Admin',
                        'notifications' => 'Kelola Notifikasi'
                    ];
                    echo $titles[$activeTab] ?? 'Admin Panel';
                    ?>
                </h1>
            </div>
            
            <div class="relative">
                <button onclick="toggleProfileMenu(event)" id="profile-btn" class="flex items-center gap-3 focus:outline-none hover:bg-slate-50 p-1.5 rounded-xl transition-colors">
                    <div class="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold shadow-sm">
                        A
                    </div>
                    <div class="flex flex-col text-left hidden sm:flex">
                        <span class="text-sm font-bold text-slate-800 leading-none mb-1"><?php echo htmlspecialchars($_SESSION['email']); ?></span>
                        <span class="text-[10px] font-medium text-slate-500 leading-none">Admin Panel</span>
                    </div>
                    <i class="fa-solid fa-chevron-down text-slate-400 text-[10px] ml-1"></i>
                </button>

                <!-- Dropdown Menu -->
                <div id="profile-dropdown" class="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 hidden z-50 transform opacity-0 scale-95 transition-all duration-200 origin-top-right">
                    <div class="p-2 border-b border-gray-50 sm:hidden">
                        <span class="block text-sm font-bold text-gray-800 truncate px-2 py-1"><?php echo htmlspecialchars($_SESSION['email']); ?></span>
                    </div>
                    <div class="p-2">
                        <button onclick="switchTab('settings'); toggleProfileMenu(event);" id="nav-settings" class="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-blue-600 rounded-lg transition-colors flex items-center">
                            <i class="fa-solid fa-gear w-5 text-center mr-2"></i> Pengaturan
                        </button>
                        <a href="../dashboard" class="w-full text-left px-3 py-2 mt-1 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors flex items-center">
                            <i class="fa-solid fa-desktop w-5 text-center mr-2"></i> Ke Member Area
                        </a>
                        <a href="../auth/logout" class="w-full text-left px-3 py-2 mt-1 text-sm text-rose-600 hover:bg-rose-50 rounded-lg transition-colors flex items-center">
                            <i class="fa-solid fa-arrow-right-from-bracket w-5 text-center mr-2"></i> Log out
                        </a>
                    </div>
                </div>
            </div>
        </header>

        <!-- Scrollable Content Area -->
        <main class="flex-1 overflow-y-auto p-8 relative">
            <?php echo $message; ?>

            <!-- TAB 0: Dashboard -->
            <div id="content-dashboard" class="<?php echo $activeTab === 'dashboard' ? 'block' : 'hidden'; ?> animate-fade-in">
                <!-- Statistik -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div class="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm flex items-center">
                        <div class="w-14 h-14 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xl mr-4"><i class="fa-solid fa-users"></i></div>
                        <div>
                            <div class="text-3xl font-bold text-gray-800"><?php echo count($users); ?></div>
                            <div class="text-sm text-gray-500 font-medium">Total Pengguna</div>
                        </div>
                    </div>
                    <div class="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm flex items-center">
                        <div class="w-14 h-14 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center text-xl mr-4"><i class="fa-solid fa-star"></i></div>
                        <div>
                            <div class="text-3xl font-bold text-gray-800">
                                <?php 
                                $premium = 0;
                                foreach($users as $u) if($u['plan'] === 'premium') $premium++;
                                echo $premium;
                                ?>
                            </div>
                            <div class="text-sm text-gray-500 font-medium">Pengguna Premium</div>
                        </div>
                    </div>
                    <div class="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm flex items-center">
                        <div class="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xl mr-4"><i class="fa-solid fa-screwdriver-wrench"></i></div>
                        <div>
                            <div class="text-3xl font-bold text-gray-800"><?php echo count($adminTools); ?></div>
                            <div class="text-sm text-gray-500 font-medium">Total Tools Aktif</div>
                        </div>
                    </div>
                </div>
                
                <!-- Real-time Activity -->
                <div class="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                    <div class="p-6 border-b border-gray-100 flex justify-between items-center bg-white">
                        <div class="flex items-center gap-3">
                            <h2 class="text-lg font-bold text-gray-800"><i class="fa-solid fa-satellite-dish text-green-500 mr-2 animate-pulse"></i> Aktivitas Real-time (5 Menit Terakhir)</h2>
                        </div>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full text-left text-sm whitespace-nowrap">
                            <thead class="bg-gray-50/50 text-gray-500 text-xs uppercase tracking-wider">
                                <tr>
                                    <th class="px-6 py-4 font-semibold">Pengguna</th>
                                    <th class="px-6 py-4 font-semibold">Sedang Membuka / Alat</th>
                                    <th class="px-6 py-4 font-semibold">Waktu Aktif</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-gray-100 bg-white">
                                <?php 
                                $stmtActive = $pdo->query("SELECT email, current_activity, last_activity_time FROM users WHERE last_activity_time >= NOW() - INTERVAL 5 MINUTE ORDER BY last_activity_time DESC");
                                $activeUsers = $stmtActive->fetchAll(PDO::FETCH_ASSOC);
                                
                                // Map tools paths to names
                                $toolMap = [];
                                foreach($adminTools as $t) {
                                    $toolMap['/' . ltrim($t['path'], '/')] = $t['title'];
                                    $toolMap[ltrim($t['path'], '/')] = $t['title'];
                                }
                                
                                if(count($activeUsers) === 0): ?>
                                    <tr>
                                        <td colspan="3" class="px-6 py-8 text-center text-gray-400">Tidak ada pengguna yang sedang online saat ini.</td>
                                    </tr>
                                <?php else: 
                                    foreach($activeUsers as $au): 
                                        $act = $au['current_activity'];
                                        $displayAct = $act;
                                        // Try to match with tool title
                                        foreach($toolMap as $path => $title) {
                                            if(strpos($act, $path) !== false) {
                                                $displayAct = "<span class='bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-bold'>" . htmlspecialchars($title) . "</span>";
                                                break;
                                            }
                                        }
                                ?>
                                    <tr class="hover:bg-blue-50/30">
                                        <td class="px-6 py-4 font-bold text-gray-800"><?php echo htmlspecialchars($au['email']); ?></td>
                                        <td class="px-6 py-4 text-gray-600"><?php echo $displayAct; ?></td>
                                        <td class="px-6 py-4 text-xs text-gray-500"><?php echo date('H:i:s', strtotime($au['last_activity_time'])); ?></td>
                                    </tr>
                                <?php endforeach; endif; ?>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- TAB 1: Kelola Klien -->
            <div id="content-clients" class="<?php echo $activeTab === 'clients' ? 'block' : 'hidden'; ?> animate-fade-in">
                <!-- Daftar Pengguna -->
                <div class="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                    <div class="p-6 border-b border-gray-100 flex justify-between items-center bg-white">
                        <div class="flex items-center gap-3">
                            <h2 class="text-lg font-bold text-gray-800"><i class="fa-solid fa-table-list text-gray-400 mr-2"></i> Daftar Klien Berlangganan</h2>
                            <span class="bg-blue-50 text-blue-700 text-xs font-bold px-3 py-1 rounded-full border border-blue-100"><?php echo count($users); ?> Total</span>
                        </div>
                        <button onclick="openAddModal()" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md shadow-blue-500/20 transition-all flex items-center">
                            <i class="fa-solid fa-plus mr-2"></i> Tambah Klien
                        </button>
                    </div>
                    <div class="overflow-x-auto p-4">
                                <table id="table-clients" class="w-full text-left text-sm whitespace-nowrap">
                                    <thead class="bg-gray-50/50 text-gray-500 text-xs uppercase tracking-wider">
                                        <tr>
                                            <th class="px-6 py-4 font-semibold">ID</th>
                                            <th class="px-6 py-4 font-semibold">Email</th>
                                            <th class="px-6 py-4 font-semibold">Catatan</th>
                                            <th class="px-6 py-4 font-semibold">Status</th>
                                            <th class="px-6 py-4 font-semibold">Paket</th>
                                            <th class="px-6 py-4 font-semibold">Masa Aktif</th>
                                            <th class="px-6 py-4 font-semibold">Last Login</th>
                                            <th class="px-6 py-4 text-right font-semibold">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody class="divide-y divide-gray-100 bg-white">
                                        <?php foreach ($users as $u): ?>
                                        <tr class="hover:bg-blue-50/30 transition-colors group">
                                            <td class="px-6 py-4">
                                                <div class="text-sm text-gray-500 font-medium">#<?php echo $u['id']; ?></div>
                                            </td>
                                            <td class="px-6 py-4">
                                                <div class="font-bold text-gray-900"><?php echo htmlspecialchars($u['email']); ?></div>
                                            </td>
                                            <td class="px-6 py-4">
                                                <?php if($u['notes']): ?>
                                                    <div class="text-[11px] text-amber-600 flex items-start truncate max-w-[150px]" title="<?php echo htmlspecialchars($u['notes']); ?>">
                                                        <i class="fa-solid fa-note-sticky mt-0.5 mr-1.5"></i> <?php echo htmlspecialchars($u['notes']); ?>
                                                    </div>
                                                <?php else: ?>
                                                    <span class="text-gray-400 text-xs">-</span>
                                                <?php endif; ?>
                                            </td>
                                            <td class="px-6 py-4">
                                                <?php if ($u['role'] === 'admin'): ?>
                                                    <span class="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-100 text-purple-700 border border-purple-200"><i class="fa-solid fa-crown mr-1"></i> Admin</span>
                                                <?php else: ?>
                                                    <?php if($u['status'] === 'active'): ?>
                                                        <span class="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200"><i class="fa-solid fa-check mr-1"></i> Aktif</span>
                                                    <?php else: ?>
                                                        <span class="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-200"><i class="fa-solid fa-ban mr-1"></i> Suspended</span>
                                                    <?php endif; ?>
                                                <?php endif; ?>
                                            </td>
                                            <td class="px-6 py-4">
                                                <?php if ($u['role'] !== 'admin'): ?>
                                                    <?php if(($u['plan'] ?? 'basic') === 'premium'): ?>
                                                        <span class="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 border border-amber-200"><i class="fa-solid fa-star mr-1 text-amber-500"></i> Premium</span>
                                                    <?php else: ?>
                                                        <span class="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-600 border border-blue-200"><i class="fa-solid fa-box mr-1"></i> Basic</span>
                                                    <?php endif; ?>
                                                <?php else: ?>
                                                    <span class="text-gray-400 text-xs">-</span>
                                                <?php endif; ?>
                                            </td>
                                            <td class="px-6 py-4 text-gray-600 font-medium text-sm">
                                                <?php 
                                                if($u['role'] === 'admin') echo 'Selamanya';
                                                else if($u['expired_at']) {
                                                    $exp = strtotime($u['expired_at']);
                                                    $is_expired = time() > $exp;
                                                    if ($is_expired) {
                                                        echo "<span class='text-rose-500 flex items-center'><i class='fa-solid fa-clock-rotate-left mr-1.5'></i> " . date('d M Y', $exp) . "</span>";
                                                    } else {
                                                        echo "<span class='text-emerald-600 flex items-center'><i class='fa-regular fa-calendar-check mr-1.5'></i> " . date('d M Y', $exp) . "</span>";
                                                    }
                                                }
                                                else echo 'Tanpa Batas'; 
                                                ?>
                                            </td>
                                            <td class="px-6 py-4 text-gray-500 text-xs">
                                                <?php echo $u['last_login'] ? date('d M Y, H:i', strtotime($u['last_login'])) : '<span class="italic text-gray-400">Belum pernah</span>'; ?>
                                            </td>
                                            <td class="px-6 py-4 text-right">
                                                <?php if ($u['role'] !== 'admin'): ?>
                                                    <div class="flex items-center justify-end gap-2">
                                                        <button onclick='openEditModal(<?php echo json_encode($u); ?>)' class="bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white h-8 w-8 rounded-lg flex items-center justify-center transition-colors" title="Edit Klien"><i class="fa-solid fa-pen"></i></button>
                                                        <a href="?delete=<?php echo $u['id']; ?>" onclick="return confirm('Peringatan: Klien yang dihapus tidak dapat dikembalikan. Lanjutkan?')" class="bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white h-8 w-8 rounded-lg flex items-center justify-center transition-colors" title="Hapus Klien"><i class="fa-solid fa-trash-can"></i></a>
                                                    </div>
                                                <?php else: ?>
                                                    <span class="text-gray-300 italic text-xs font-medium">Root</span>
                                                <?php endif; ?>
                                            </td>
                                        </tr>
                                        <?php endforeach; ?>
                                    </tbody>
                                </table>
                            </div>
                        </div>
            </div>

            <!-- TAB 2: Pengaturan Admin -->
            <div id="content-settings" class="<?php echo $activeTab === 'settings' ? 'block' : 'hidden'; ?> animate-fade-in">
                <!-- Backup Section -->
                <div class="max-w-lg mx-auto mt-8 mb-6 bg-blue-50 border border-blue-200 p-6 rounded-2xl flex items-center justify-between shadow-sm">
                    <div>
                        <h3 class="font-bold text-blue-800">Backup Database Manual</h3>
                        <p class="text-xs text-blue-600 mt-1">Unduh seluruh data (klien, tools, templates) ke format .sql secara instan.</p>
                    </div>
                    <a href="backup_db" class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-5 rounded-xl text-sm transition-all shadow-md shadow-blue-500/30 flex items-center shrink-0 ml-4">
                        <i class="fa-solid fa-download mr-2"></i> Download .SQL
                    </a>
                </div>

                <div class="max-w-lg mx-auto bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
                    <h2 class="text-xl font-bold mb-2 text-gray-800"><i class="fa-solid fa-shield-halved text-blue-600 mr-2"></i>Keamanan Akun Utama</h2>
                    <p class="text-sm text-gray-500 mb-8">Ubah kata sandi superadmin Anda untuk menjaga keamanan sistem secara keseluruhan.</p>
                    
                    <form action="?tab=settings" method="POST" class="space-y-5">
                        <input type="hidden" name="action" value="change_admin_password">
                        <div>
                            <label class="block text-sm font-semibold text-gray-700 mb-1.5">Password Saat Ini</label>
                            <input type="password" name="current_password" required class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all">
                        </div>
                        <hr class="border-gray-100">
                        <div>
                            <label class="block text-sm font-semibold text-gray-700 mb-1.5">Password Baru</label>
                            <input type="password" name="new_password" required minlength="6" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all">
                        </div>
                        <div>
                            <label class="block text-sm font-semibold text-gray-700 mb-1.5">Konfirmasi Password Baru</label>
                            <input type="password" name="confirm_password" required minlength="6" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all">
                        </div>
                        <button type="submit" class="w-full bg-slate-900 text-white font-bold py-3.5 rounded-xl hover:bg-black transition-all shadow-lg hover:shadow-xl mt-4">Simpan Password Baru</button>
                    </form>
                </div>
            </div>

            <!-- TAB 3: API Key Manager -->
            <div id="content-api_keys" class="<?php echo $activeTab === 'api_keys' ? 'block' : 'hidden'; ?> animate-fade-in">
                <!-- Stats Cards -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 mt-2">
                    <div class="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4 shadow-sm">
                        <div class="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xl">
                            <i class="fa-solid fa-layer-group"></i>
                        </div>
                        <div>
                            <p class="text-sm font-medium text-slate-500">Total Kunci (Keys)</p>
                            <h4 class="text-2xl font-bold text-slate-900"><?php echo count($apiKeys); ?></h4>
                        </div>
                    </div>
                    <div class="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4 shadow-sm">
                        <div class="w-12 h-12 rounded-full bg-green-50 text-green-600 flex items-center justify-center text-xl">
                            <i class="fa-solid fa-check"></i>
                        </div>
                        <div>
                            <p class="text-sm font-medium text-slate-500">Kunci Aktif</p>
                            <h4 class="text-2xl font-bold text-green-600"><?php echo $activeCount; ?></h4>
                        </div>
                    </div>
                    <div class="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4 shadow-sm">
                        <div class="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center text-xl">
                            <i class="fa-solid fa-ban"></i>
                        </div>
                        <div>
                            <p class="text-sm font-medium text-slate-500">Habis Limit (Exhausted)</p>
                            <h4 class="text-2xl font-bold text-red-600"><?php echo $exhaustedCount; ?></h4>
                        </div>
                    </div>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <!-- Left: Table -->
                    <div class="lg:col-span-2">
                        <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                            <div class="p-5 border-b border-slate-200 bg-slate-50/50">
                                <h3 class="font-bold text-slate-800">Daftar API Key Tersimpan</h3>
                            </div>
                            <div class="overflow-x-auto">
                                <table class="w-full text-left border-collapse">
                                    <thead>
                                        <tr class="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                                            <th class="p-4 font-semibold">Service</th>
                                            <th class="p-4 font-semibold">API Key</th>
                                            <th class="p-4 font-semibold text-center">Status</th>
                                            <th class="p-4 font-semibold text-center">Usage</th>
                                            <th class="p-4 font-semibold text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody class="divide-y divide-slate-100 text-sm">
                                        <?php if (count($apiKeys) > 0): ?>
                                            <?php foreach ($apiKeys as $key): ?>
                                            <tr class="hover:bg-slate-50 transition-colors">
                                                <td class="p-4 font-medium text-slate-700">
                                                    <span class="bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-md text-xs border border-indigo-100">
                                                        <?php echo htmlspecialchars($key['service_name']); ?>
                                                    </span>
                                                </td>
                                                <td class="p-4 text-slate-600 font-mono text-xs">
                                                    <?php echo htmlspecialchars(substr($key['api_key'], 0, 10)) . '...' . htmlspecialchars(substr($key['api_key'], -5)); ?>
                                                </td>
                                                <td class="p-4 text-center">
                                                    <?php if ($key['status'] === 'active'): ?>
                                                        <span class="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                                                            <span class="w-1.5 h-1.5 rounded-full bg-green-500"></span> Aktif
                                                        </span>
                                                    <?php else: ?>
                                                        <span class="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium bg-red-50 text-red-700 border border-red-200">
                                                            <span class="w-1.5 h-1.5 rounded-full bg-red-500"></span> Habis
                                                        </span>
                                                    <?php endif; ?>
                                                </td>
                                                <td class="p-4 text-center font-medium text-slate-500">
                                                    <?php echo $key['usage_count']; ?>x
                                                </td>
                                                <td class="p-4 text-right space-x-2">
                                                    <?php if ($key['status'] === 'exhausted'): ?>
                                                    <form method="POST" action="?tab=api_keys" class="inline">
                                                        <input type="hidden" name="action" value="reset_key">
                                                        <input type="hidden" name="id" value="<?php echo $key['id']; ?>">
                                                        <button type="submit" class="text-blue-500 hover:bg-blue-50 w-8 h-8 rounded-md transition-colors" title="Reset Status ke Aktif">
                                                            <i class="fa-solid fa-rotate-left"></i>
                                                        </button>
                                                    </form>
                                                    <?php endif; ?>
                                                    <form method="POST" action="?tab=api_keys" class="inline" onsubmit="return confirm('Hapus API Key ini?');">
                                                        <input type="hidden" name="action" value="delete_key">
                                                        <input type="hidden" name="id" value="<?php echo $key['id']; ?>">
                                                        <button type="submit" class="text-red-500 hover:bg-red-50 w-8 h-8 rounded-md transition-colors" title="Hapus Permanen">
                                                            <i class="fa-solid fa-trash-can"></i>
                                                        </button>
                                                    </form>
                                                </td>
                                            </tr>
                                            <?php endforeach; ?>
                                        <?php else: ?>
                                            <tr>
                                                <td colspan="5" class="p-8 text-center text-slate-500">Belum ada API Key tersimpan.</td>
                                            </tr>
                                        <?php endif; ?>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <!-- Right: Add Form -->
                    <div>
                        <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6 sticky top-6">
                            <div class="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center text-xl mb-4">
                                <i class="fa-solid fa-plus"></i>
                            </div>
                            <h3 class="font-bold text-slate-800 text-lg mb-1">Tambah Kunci Baru</h3>
                            <p class="text-slate-500 text-sm mb-6">Suntikkan API Key gratisan sebanyak-banyaknya di sini. Sistem akan mengacaknya secara otomatis.</p>
                            
                            <form method="POST" action="?tab=api_keys">
                                <input type="hidden" name="action" value="add_key">
                                
                                <div class="mb-4">
                                    <label class="block text-sm font-semibold text-slate-700 mb-1.5">Nama Layanan</label>
                                    <input type="text" name="service_name" list="api_services" class="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" placeholder="Pilih atau ketik nama layanan API baru..." required autocomplete="off">
                                    <datalist id="api_services">
                                        <option value="photoroom">Photoroom (Foto Produk & Edit)</option>
                                        <option value="clipdrop">Clipdrop (Hapus BG, Expand, Clean)</option>
                                        <option value="gemini">Google Gemini AI (Teks & Visi)</option>
                                        <option value="openrouter">OpenRouter AI</option>
                                        <option value="unsplash">Unsplash API (Background)</option>
                                        <option value="pixabay">Pixabay API (Ornamen)</option>
                                        <option value="tinify">Tinify / TinyPNG (Kompresor)</option>
                                    </datalist>
                                </div>
                                
                                <div class="mb-5">
                                    <label class="block text-sm font-semibold text-slate-700 mb-1.5">Daftar API Key</label>
                                    <textarea name="api_keys_list" rows="5" class="w-full border border-slate-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-mono" placeholder="Tempel kunci di sini...&#10;Satu baris untuk satu kunci.&#10;Boleh paste puluhan kunci sekaligus!" required></textarea>
                                </div>
                                
                                <button type="submit" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg shadow-md transition-colors flex items-center justify-center gap-2">
                                    <i class="fa-solid fa-cloud-arrow-up"></i> Simpan ke Gudang
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            <!-- TAB: TEMPLATES -->
            <div id="tab-templates" class="<?php echo $activeTab === 'templates' ? '' : 'hidden'; ?> space-y-6">
                <div class="flex justify-between items-center mb-6">
                    <div>
                        <h2 class="text-2xl font-bold text-slate-800">Manajemen Template</h2>
                        <p class="text-slate-500 text-sm mt-1">Tambah, edit, atau hapus desain template dari Template Center.</p>
                    </div>
                    <button onclick="openTemplateModal()" class="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-blue-500/30 transition-all flex items-center gap-2 text-sm">
                        <i class="fa-solid fa-plus"></i> Tambah Template
                    </button>
                </div>

                <!-- Template Center Setting Toggle -->
                <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h3 class="font-bold text-slate-800">Status Akses Template Center</h3>
                        <p class="text-sm text-slate-500">Jika dinonaktifkan, halaman Template Center akan menampilkan status "Coming Soon" ke pengguna.</p>
                    </div>
                    <form method="POST" action="?tab=templates" class="flex items-center gap-3 shrink-0">
                        <input type="hidden" name="action" value="toggle_template_center">
                        <select name="is_active" class="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-blue-500 focus:border-blue-500 outline-none font-medium bg-slate-50">
                            <option value="1" <?php echo $templateCenterActive === '1' ? 'selected' : ''; ?>>🟢 Aktif</option>
                            <option value="0" <?php echo $templateCenterActive === '0' ? 'selected' : ''; ?>>🔴 Coming Soon</option>
                        </select>
                        <button type="submit" class="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm">Simpan Status</button>
                    </form>
                </div>

                <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead>
                                <tr class="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                                    <th class="p-4 font-semibold w-24">Tampilan</th>
                                    <th class="p-4 font-semibold">Info Template</th>
                                    <th class="p-4 font-semibold">Badge</th>
                                    <th class="p-4 font-semibold">Kategori</th>
                                    <th class="p-4 font-semibold text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 text-sm">
                                <?php foreach ($adminTemplates as $t): ?>
                                <tr class="hover:bg-slate-50 transition-colors">
                                    <td class="p-4">
                                        <div class="w-12 h-12 rounded-lg bg-gradient-to-br <?php echo htmlspecialchars($t['color']); ?> flex items-center justify-center text-white shadow-sm">
                                            <i class="fa-solid <?php echo htmlspecialchars($t['icon']); ?> text-lg drop-shadow-sm"></i>
                                        </div>
                                    </td>
                                    <td class="p-4">
                                        <div class="font-bold text-slate-800"><?php echo htmlspecialchars($t['title']); ?></div>
                                        <div class="text-xs text-slate-500 mt-1 max-w-[200px] truncate"><?php echo htmlspecialchars($t['desc_text']); ?></div>
                                    </td>
                                    <td class="p-4">
                                        <span class="px-2 py-1 rounded-md text-xs font-bold <?php echo $t['badge'] === 'PREMIUM' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'; ?>">
                                            <?php echo htmlspecialchars($t['badge']); ?>
                                        </span>
                                    </td>
                                    <td class="p-4">
                                        <span class="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md text-xs border border-slate-200 font-medium">
                                            <?php echo htmlspecialchars($t['category']); ?>
                                        </span>
                                    </td>
                                    <td class="p-4 text-right space-x-2">
                                        <button onclick='editTemplate(<?php echo json_encode($t); ?>)' class="text-blue-500 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-2 py-1.5 rounded transition-colors" title="Edit">
                                            <i class="fa-solid fa-pen"></i>
                                        </button>
                                        <form method="POST" action="?tab=templates" class="inline-block" onsubmit="return confirm('Hapus template ini?');">
                                            <input type="hidden" name="action" value="delete_template">
                                            <input type="hidden" name="id" value="<?php echo $t['id']; ?>">
                                            <button type="submit" class="text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-2 py-1.5 rounded transition-colors" title="Hapus">
                                                <i class="fa-solid fa-trash"></i>
                                            </button>
                                        </form>
                                    </td>
                                </tr>
                                <?php endforeach; ?>
                                <?php if (count($adminTemplates) === 0): ?>
                                <tr><td colspan="5" class="p-8 text-center text-slate-500">Belum ada template.</td></tr>
                                <?php endif; ?>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- TAB: TOOLS -->
            <div id="tab-tools" class="<?php echo $activeTab === 'tools' ? '' : 'hidden'; ?> space-y-6">
                <div class="flex justify-between items-center mb-6">
                    <div>
                        <h2 class="text-2xl font-bold text-slate-800">Manajemen Super Tools</h2>
                        <p class="text-slate-500 text-sm mt-1">Kelola daftar generator dan fitur AI utama yang akan tampil di Dashboard.</p>
                    </div>
                    <button onclick="openToolModal()" class="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-indigo-500/30 transition-all flex items-center gap-2 text-sm">
                        <i class="fa-solid fa-plus"></i> Tambah Tool Baru
                    </button>
                </div>

                <div class="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead>
                                <tr class="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                                    <th class="p-4 font-semibold w-24">Tampilan</th>
                                    <th class="p-4 font-semibold">Info Tool</th>
                                    <th class="p-4 font-semibold">Urutan</th>
                                    <th class="p-4 font-semibold">Status</th>
                                    <th class="p-4 font-semibold">Kategori</th>
                                    <th class="p-4 font-semibold text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 text-sm">
                                <?php foreach ($adminTools as $t): ?>
                                <tr class="hover:bg-slate-50 transition-colors">
                                    <td class="p-4">
                                        <?php if ($t['thumbnail']): ?>
                                            <div class="w-12 h-12 rounded-lg bg-gray-100 border border-gray-200 overflow-hidden shadow-sm">
                                                <img src="../<?php echo htmlspecialchars($t['thumbnail']); ?>" class="w-full h-full object-cover">
                                            </div>
                                        <?php else: ?>
                                            <div class="w-12 h-12 rounded-lg bg-gradient-to-br <?php echo htmlspecialchars($t['color']); ?> flex items-center justify-center text-white shadow-sm">
                                                <i class="fa-solid <?php echo htmlspecialchars($t['icon']); ?> text-lg drop-shadow-sm"></i>
                                            </div>
                                        <?php endif; ?>
                                    </td>
                                    <td class="p-4">
                                        <div class="font-bold text-slate-800"><?php echo htmlspecialchars($t['title']); ?></div>
                                        <div class="text-xs text-slate-500 mt-1 max-w-[200px] truncate"><?php echo htmlspecialchars($t['desc_text']); ?></div>
                                        <div class="text-[10px] text-indigo-500 mt-1 font-mono"><?php echo htmlspecialchars($t['path']); ?></div>
                                    </td>
                                    <td class="p-4">
                                        <div class="text-sm font-bold text-slate-700"><?php echo isset($t['sort_order']) ? htmlspecialchars($t['sort_order']) : '0'; ?></div>
                                    </td>
                                    <td class="p-4">
                                        <div class="flex flex-col gap-1.5 items-start">
                                            <span class="px-2 py-1 rounded-md text-[10px] font-bold <?php echo $t['status'] === 'active' ? 'bg-green-100 text-green-700' : ($t['status'] === 'comingsoon' ? 'bg-indigo-100 text-indigo-700' : 'bg-red-100 text-red-700'); ?>">
                                                <?php echo $t['status'] === 'active' ? 'AKTIF' : ($t['status'] === 'comingsoon' ? 'COMING SOON' : 'NONAKTIF'); ?>
                                            </span>
                                            <span class="px-2 py-1 rounded-md text-[10px] font-bold <?php echo $t['badge'] === 'PREMIUM' ? 'bg-amber-100 text-amber-700' : ($t['badge'] === 'FREE' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'); ?>">
                                                <?php echo htmlspecialchars($t['badge']); ?>
                                            </span>
                                        </div>
                                    </td>
                                    <td class="p-4">
                                        <span class="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md text-xs border border-slate-200 font-medium">
                                            <?php echo htmlspecialchars($t['category']); ?>
                                        </span>
                                    </td>
                                    <td class="p-4 text-right space-x-2">
                                        <button onclick='editTool(<?php echo json_encode($t); ?>)' class="text-blue-500 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-2 py-1.5 rounded transition-colors" title="Edit">
                                            <i class="fa-solid fa-pen"></i>
                                        </button>
                                        <form method="POST" action="?tab=tools" class="inline-block" onsubmit="return confirm('Hapus tool ini?');">
                                            <input type="hidden" name="action" value="delete_tool">
                                            <input type="hidden" name="id" value="<?php echo $t['id']; ?>">
                                            <button type="submit" class="text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-2 py-1.5 rounded transition-colors" title="Hapus">
                                                <i class="fa-solid fa-trash"></i>
                                            </button>
                                        </form>
                                    </td>
                                </tr>
                                <?php endforeach; ?>
                                <?php if (count($adminTools) === 0): ?>
                                <tr><td colspan="5" class="p-8 text-center text-slate-500">Belum ada tool terdaftar.</td></tr>
                                <?php endif; ?>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <!-- TAB 6: Notifications -->
            <div id="content-notifications" class="<?php echo $activeTab === 'notifications' ? 'block' : 'hidden'; ?> animate-fade-in space-y-6">
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <!-- Form Buat Notifikasi -->
                    <div class="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                        <h2 class="text-lg font-bold text-slate-800 mb-4"><i class="fa-solid fa-paper-plane text-blue-600 mr-2"></i> Buat Notifikasi</h2>
                        <form method="POST" action="?tab=notifications" class="space-y-4">
                            <input type="hidden" name="action" value="add_notification">
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-1.5">Judul</label>
                                <input type="text" name="title" required class="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm">
                            </div>
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-1.5">Pesan / Isi Notifikasi</label>
                                <textarea name="message" rows="4" required class="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"></textarea>
                            </div>
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-1.5">Link Tujuan (Opsional)</label>
                                <input type="text" name="link" placeholder="https://..." class="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm">
                            </div>
                            <div>
                                <label class="block text-sm font-semibold text-gray-700 mb-1.5">Tipe</label>
                                <select name="type" class="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm">
                                    <option value="info">Info (Biru)</option>
                                    <option value="update">Update (Hijau)</option>
                                    <option value="promo">Promo (Kuning)</option>
                                    <option value="alert">Alert (Merah)</option>
                                </select>
                            </div>
                            <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg shadow-lg shadow-blue-500/30 transition-colors">Kirim Notifikasi Global</button>
                        </form>
                    </div>
                    
                    <!-- Riwayat Notifikasi -->
                    <div class="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                        <div class="p-6 border-b border-slate-100">
                            <h2 class="text-lg font-bold text-slate-800"><i class="fa-solid fa-clock-rotate-left text-slate-500 mr-2"></i> Riwayat Notifikasi</h2>
                        </div>
                        <div class="overflow-x-auto">
                            <table class="w-full text-left border-collapse text-sm">
                                <thead>
                                    <tr class="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider">
                                        <th class="p-4 font-semibold w-1/4">Tanggal</th>
                                        <th class="p-4 font-semibold w-1/2">Isi Notifikasi</th>
                                        <th class="p-4 font-semibold text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-slate-100">
                                    <?php foreach ($adminNotifications as $n): ?>
                                    <tr class="hover:bg-slate-50">
                                        <td class="p-4 text-xs text-slate-500">
                                            <?php echo date('d M Y, H:i', strtotime($n['created_at'])); ?>
                                        </td>
                                        <td class="p-4">
                                            <div class="font-bold text-slate-800 flex items-center gap-2">
                                                <?php 
                                                if ($n['type'] === 'update') echo '<i class="fa-solid fa-circle-check text-emerald-500"></i>';
                                                else if ($n['type'] === 'promo') echo '<i class="fa-solid fa-star text-amber-500"></i>';
                                                else if ($n['type'] === 'alert') echo '<i class="fa-solid fa-circle-exclamation text-rose-500"></i>';
                                                else echo '<i class="fa-solid fa-circle-info text-blue-500"></i>';
                                                ?>
                                                <?php echo htmlspecialchars($n['title']); ?>
                                            </div>
                                            <div class="text-slate-600 mt-1 line-clamp-2"><?php echo htmlspecialchars($n['message']); ?></div>
                                        </td>
                                        <td class="p-4 text-right">
                                            <form method="POST" action="?tab=notifications" onsubmit="return confirm('Hapus notifikasi ini?');">
                                                <input type="hidden" name="action" value="delete_notification">
                                                <input type="hidden" name="id" value="<?php echo $n['id']; ?>">
                                                <button type="submit" class="text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 rounded transition-colors">
                                                    <i class="fa-solid fa-trash"></i>
                                                </button>
                                            </form>
                                        </td>
                                    </tr>
                                    <?php endforeach; ?>
                                    <?php if (count($adminNotifications) === 0): ?>
                                    <tr><td colspan="3" class="p-8 text-center text-slate-500">Belum ada riwayat notifikasi.</td></tr>
                                    <?php endif; ?>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

        </main>
    </div>

    <!-- Add User Modal -->
    <div id="addModal" class="fixed inset-0 bg-slate-900/40 hidden z-50 flex items-center justify-center backdrop-blur-sm p-4 opacity-0 transition-opacity duration-300">
        <div class="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden transform scale-95 transition-transform duration-300" id="addModalContent">
            <div class="p-5 border-b border-gray-100 flex justify-between items-center bg-white">
                <h3 class="font-bold text-lg text-gray-800"><i class="fa-solid fa-user-plus text-blue-600 mr-2"></i> Akun Klien Baru</h3>
                <button onclick="closeAddModal()" class="text-gray-400 hover:text-rose-500 hover:bg-rose-50 w-8 h-8 rounded-full transition-colors flex items-center justify-center"><i class="fa-solid fa-xmark text-lg"></i></button>
            </div>
            <form action="?tab=clients" method="POST" class="p-6 space-y-4 bg-gray-50/50">
                <input type="hidden" name="action" value="add_user">
                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Email Klien</label>
                    <input type="email" name="email" required class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm transition-all" placeholder="email@contoh.com">
                </div>
                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Pilih Paket</label>
                    <select name="plan" class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 font-medium">
                        <option value="basic">📦 Paket Basic (5 Tools Dasar)</option>
                        <option value="premium">⭐ Paket Premium (Semua Tools)</option>
                    </select>
                </div>
                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Password Awal</label>
                    <div class="flex">
                        <input type="text" name="password" id="gen_password" required class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-l-xl focus:ring-2 focus:ring-blue-500 text-sm transition-all">
                        <button type="button" onclick="generatePassword()" class="bg-blue-50 px-3 border border-gray-200 border-l-0 rounded-r-xl hover:bg-blue-100 text-blue-600 transition-colors" title="Generate Acak"><i class="fa-solid fa-dice"></i></button>
                    </div>
                </div>
                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Masa Aktif Berakhir Pada</label>
                    <input type="date" name="expired_at" class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm transition-all">
                    <p class="text-[10px] text-gray-500 mt-1">Kosongkan jika aktif selamanya</p>
                </div>
                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Catatan Khusus</label>
                    <textarea name="notes" rows="2" class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm transition-all" placeholder="Catatan pembelian..."></textarea>
                </div>
                <div class="pt-2">
                    <button type="submit" class="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition shadow-lg shadow-blue-500/30">Buat Akun Sekarang</button>
                </div>
            </form>
        </div>
    </div>

    <!-- Edit User Modal -->
    <div id="editModal" class="fixed inset-0 bg-slate-900/40 hidden z-50 flex items-center justify-center backdrop-blur-sm p-4 opacity-0 transition-opacity duration-300">
        <div class="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden transform scale-95 transition-transform duration-300" id="editModalContent">
            <div class="p-5 border-b border-gray-100 flex justify-between items-center bg-white">
                <h3 class="font-bold text-lg text-gray-800"><i class="fa-solid fa-pen-to-square text-blue-600 mr-2"></i> Edit Klien</h3>
                <button onclick="closeEditModal()" class="text-gray-400 hover:text-rose-500 hover:bg-rose-50 w-8 h-8 rounded-full transition-colors flex items-center justify-center"><i class="fa-solid fa-xmark text-lg"></i></button>
            </div>
            <form action="?tab=clients" method="POST" class="p-6 space-y-4 bg-gray-50/50">
                <input type="hidden" name="action" value="edit_user">
                <input type="hidden" name="user_id" id="edit_user_id">
                
                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Email (Read Only)</label>
                    <input type="email" id="edit_email" readonly class="w-full px-3 py-2.5 border border-gray-200 rounded-xl bg-gray-100 text-gray-500 cursor-not-allowed">
                </div>
                
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1.5">Status Akses</label>
                        <select name="status" id="edit_status" class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 font-medium">
                            <option value="active">🟢 Active</option>
                            <option value="suspended">🔴 Suspended</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1.5">Paket Layanan</label>
                        <select name="plan" id="edit_plan" class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 font-medium">
                            <option value="basic">📦 Basic</option>
                            <option value="premium">⭐ Premium</option>
                        </select>
                    </div>
                </div>
                
                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Berakhir Pada</label>
                    <input type="date" name="expired_at" id="edit_expired_at" class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm">
                </div>

                <div class="p-4 bg-amber-50 border border-amber-200 rounded-xl">
                    <label class="block text-sm font-semibold text-amber-900 mb-1.5"><i class="fa-solid fa-key mr-1"></i> Reset Password (Opsional)</label>
                    <p class="text-[10px] text-amber-700 mb-2">Biarkan kosong jika tidak ingin mengganti password klien.</p>
                    <input type="text" name="new_password" placeholder="Password baru klien..." class="w-full px-3 py-2.5 bg-white border border-amber-300 rounded-xl focus:ring-2 focus:ring-amber-500 text-sm">
                </div>

                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Catatan Admin</label>
                    <textarea name="notes" id="edit_notes" rows="2" class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm"></textarea>
                </div>

                <div class="pt-2">
                    <button type="submit" class="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition shadow-lg shadow-blue-500/30">Simpan Perubahan</button>
                </div>
            </form>
        </div>
    </div>

    <style>
        .animate-fade-in { animation: fadeIn 0.4s ease-out forwards; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    </style>

    <script>
        function switchTab(tabId) {
            // Update sidebar buttons
            if(document.getElementById('nav-dashboard')) {
                document.getElementById('nav-dashboard').className = `w-full flex items-center px-6 py-3 text-sm font-medium transition-colors ${tabId === 'dashboard' ? 'sidebar-item-active' : 'sidebar-item-inactive'}`;
            }
            if(document.getElementById('nav-clients')) {
                document.getElementById('nav-clients').className = `w-full flex items-center px-6 py-3 text-sm font-medium transition-colors ${tabId === 'clients' ? 'sidebar-item-active' : 'sidebar-item-inactive'}`;
            }
            if(document.getElementById('nav-api_keys')) {
                document.getElementById('nav-api_keys').className = `w-full flex items-center px-6 py-3 text-sm font-medium transition-colors ${tabId === 'api_keys' ? 'sidebar-item-active' : 'sidebar-item-inactive'}`;
            }
            if(document.getElementById('nav-templates')) {
                document.getElementById('nav-templates').className = `w-full flex items-center px-6 py-3 text-sm font-medium transition-colors ${tabId === 'templates' ? 'sidebar-item-active' : 'sidebar-item-inactive'}`;
            }
            if(document.getElementById('nav-tools')) {
                document.getElementById('nav-tools').className = `w-full flex items-center px-6 py-3 text-sm font-medium transition-colors ${tabId === 'tools' ? 'sidebar-item-active' : 'sidebar-item-inactive'}`;
            }
            if(document.getElementById('nav-notifications')) {
                document.getElementById('nav-notifications').className = `w-full flex items-center px-6 py-3 text-sm font-medium transition-colors ${tabId === 'notifications' ? 'sidebar-item-active' : 'sidebar-item-inactive'}`;
            }
            
            // Update page title
            const titles = {
                'dashboard': 'Dashboard Overview',
                'clients': 'Manajemen Klien',
                'settings': 'Pengaturan Admin',
                'api_keys': 'API Key Pool',
                'templates': 'Kelola Template',
                'tools': 'Kelola Tools',
                'notifications': 'Kelola Notifikasi'
            };
            if(document.getElementById('page-title')) {
                document.getElementById('page-title').innerText = titles[tabId] || titles['dashboard'];
            }

            // Hide all content blocks
            const contents = ['dashboard', 'clients', 'api_keys', 'templates', 'tools', 'settings', 'notifications'];

            // Update content safely
            if(document.getElementById('content-dashboard')) {
                document.getElementById('content-dashboard').className = tabId === 'dashboard' ? 'block animate-fade-in' : 'hidden';
            }
            if(document.getElementById('content-clients')) {
                document.getElementById('content-clients').className = tabId === 'clients' ? 'block animate-fade-in' : 'hidden';
            }
            if(document.getElementById('content-settings')) {
                document.getElementById('content-settings').className = tabId === 'settings' ? 'block animate-fade-in' : 'hidden';
            }
            if(document.getElementById('content-api_keys')) {
                document.getElementById('content-api_keys').className = tabId === 'api_keys' ? 'block animate-fade-in' : 'hidden';
            }
            if(document.getElementById('tab-templates')) {
                document.getElementById('tab-templates').className = tabId === 'templates' ? 'block animate-fade-in' : 'hidden';
            }
            if(document.getElementById('tab-tools')) {
                document.getElementById('tab-tools').className = tabId === 'tools' ? 'block animate-fade-in' : 'hidden';
            }
            if(document.getElementById('content-notifications')) {
                document.getElementById('content-notifications').className = tabId === 'notifications' ? 'block animate-fade-in space-y-6' : 'hidden';
            }
            
            // Update URL quietly
            window.history.replaceState({}, '', '?tab=' + tabId);
        }

        function generatePassword() {
            const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$";
            let pass = "";
            for (let i = 0; i < 10; i++) { pass += chars.charAt(Math.floor(Math.random() * chars.length)); }
            document.getElementById('gen_password').value = pass;
        }

        function openAddModal() {
            // Generate a random password automatically when opening
            generatePassword();
            const modal = document.getElementById('addModal');
            const modalContent = document.getElementById('addModalContent');
            modal.classList.remove('hidden');
            setTimeout(() => {
                modal.classList.remove('opacity-0');
                modalContent.classList.remove('scale-95');
            }, 10);
        }

        function closeAddModal() {
            const modal = document.getElementById('addModal');
            const modalContent = document.getElementById('addModalContent');
            modal.classList.add('opacity-0');
            modalContent.classList.add('scale-95');
            setTimeout(() => { modal.classList.add('hidden'); }, 300);
        }

        function openEditModal(user) {
            document.getElementById('edit_user_id').value = user.id;
            document.getElementById('edit_email').value = user.email;
            document.getElementById('edit_status').value = user.status;
            document.getElementById('edit_plan').value = user.plan || 'basic';
            document.getElementById('edit_expired_at').value = user.expired_at || '';
            document.getElementById('edit_notes').value = user.notes || '';
            
            const modal = document.getElementById('editModal');
            const modalContent = document.getElementById('editModalContent');
            
            modal.classList.remove('hidden');
            // Allow display block to apply before adding opacity
            setTimeout(() => {
                modal.classList.remove('opacity-0');
                modalContent.classList.remove('scale-95');
            }, 10);
        }

        function closeEditModal() {
            const modal = document.getElementById('editModal');
            const modalContent = document.getElementById('editModalContent');
            
            modal.classList.add('opacity-0');
            modalContent.classList.add('scale-95');
            
            setTimeout(() => {
                modal.classList.add('hidden');
            }, 300);
        }
    </script>

    <!-- Template Modal -->
    <div id="templateModal" class="fixed inset-0 bg-slate-900/40 hidden z-50 flex items-center justify-center backdrop-blur-sm p-4 opacity-0 transition-opacity duration-300">
        <div class="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden transform scale-95 transition-transform duration-300" id="templateModalContent">
            <div class="p-5 border-b border-gray-100 flex justify-between items-center bg-white">
                <h3 class="font-bold text-lg text-gray-800" id="templateModalTitle"><i class="fa-solid fa-layer-group text-blue-600 mr-2"></i> Tambah Template</h3>
                <button onclick="closeTemplateModal()" class="text-gray-400 hover:text-rose-500 hover:bg-rose-50 w-8 h-8 rounded-full transition-colors flex items-center justify-center"><i class="fa-solid fa-xmark text-lg"></i></button>
            </div>
            <form action="?tab=templates" method="POST" enctype="multipart/form-data" class="p-6 space-y-4 bg-gray-50/50 max-h-[80vh] overflow-y-auto">
                <input type="hidden" name="action" id="tpl_action" value="add_template">
                <input type="hidden" name="id" id="tpl_id">
                
                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Judul Template</label>
                    <input type="text" name="title" id="tpl_title" required class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm">
                </div>

                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Gambar Thumbnail</label>
                    <input type="file" name="thumbnail" id="tpl_thumbnail" accept="image/*" class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100">
                    <p class="text-[10px] text-gray-500 mt-1">Kosongkan jika ingin tetap menggunakan Icon & Warna Gradien.</p>
                </div>
                
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1.5">Kategori</label>
                        <select name="category" id="tpl_category" class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm font-medium">
                            <option value="Spanduk">Spanduk</option>
                            <option value="Kartu Nama">Kartu Nama</option>
                            <option value="Brosur">Brosur</option>
                            <option value="Lainnya">Lainnya</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1.5">Tipe Akses</label>
                        <select name="badge" id="tpl_badge" class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm font-medium">
                            <option value="NEW">NEW</option>
                            <option value="FREE">FREE</option>
                            <option value="PREMIUM">PREMIUM</option>
                        </select>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1.5">Icon (FontAwesome)</label>
                        <input type="text" name="icon" id="tpl_icon" placeholder="fa-image" required class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm">
                        <p class="text-[10px] text-gray-500 mt-1">Misal: fa-image, fa-rectangle-ad</p>
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1.5">Gradien Warna</label>
                        <select name="color" id="tpl_color" class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm font-medium">
                            <option value="from-blue-500 to-cyan-400">Blue Cyan</option>
                            <option value="from-emerald-500 to-teal-600">Emerald Teal</option>
                            <option value="from-purple-500 to-indigo-600">Purple Indigo</option>
                            <option value="from-amber-500 to-orange-600">Amber Orange</option>
                            <option value="from-rose-500 to-pink-600">Rose Pink</option>
                            <option value="from-yellow-500 to-amber-600">Yellow Amber</option>
                        </select>
                    </div>
                </div>
                
                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Link Google Drive</label>
                    <input type="url" name="driveUrl" id="tpl_drive" required placeholder="https://drive.google.com/..." class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm">
                </div>

                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Deskripsi Singkat</label>
                    <textarea name="desc_text" id="tpl_desc" rows="3" required class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 text-sm transition-all" placeholder="Tulis deskripsi template..."></textarea>
                </div>
                
                <div class="pt-2">
                    <button type="submit" class="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition shadow-lg shadow-blue-500/30" id="tpl_submit_btn">Simpan Template</button>
                </div>
            </form>
        </div>
    </div>

    <!-- Tool Modal -->
    <div id="toolModal" class="fixed inset-0 bg-slate-900/40 hidden z-50 flex items-center justify-center backdrop-blur-sm p-4 opacity-0 transition-opacity duration-300">
        <div class="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden transform scale-95 transition-transform duration-300" id="toolModalContent">
            <div class="p-5 border-b border-gray-100 flex justify-between items-center bg-white">
                <h3 class="font-bold text-lg text-gray-800" id="toolModalTitle"><i class="fa-solid fa-screwdriver-wrench text-indigo-600 mr-2"></i> Tambah Tool Baru</h3>
                <button onclick="closeToolModal()" class="text-gray-400 hover:text-rose-500 hover:bg-rose-50 w-8 h-8 rounded-full transition-colors flex items-center justify-center"><i class="fa-solid fa-xmark text-lg"></i></button>
            </div>
            <form action="?tab=tools" method="POST" enctype="multipart/form-data" class="p-6 space-y-4 bg-gray-50/50 max-h-[80vh] overflow-y-auto">
                <input type="hidden" name="action" id="tool_action" value="add_tool">
                <input type="hidden" name="id" id="tool_id">
                
                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Judul Tool</label>
                    <input type="text" name="title" id="tool_title" required class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-sm">
                </div>

                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Gambar Thumbnail</label>
                    <input type="file" name="thumbnail" id="tool_thumbnail" accept="image/*" class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-sm file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100">
                    <p class="text-[10px] text-gray-500 mt-1">Kosongkan jika ingin tetap menggunakan Icon & Warna Gradien.</p>
                </div>

                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Path / URL Tool</label>
                    <input type="text" name="path" id="tool_path" required placeholder="features/nama-folder/index.php" class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-sm font-mono">
                </div>
                
                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Urutan (Sort Order)</label>
                    <input type="number" name="sort_order" id="tool_sort_order" value="0" class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-sm">
                    <p class="text-[10px] text-gray-500 mt-1">Angka lebih kecil akan tampil lebih dulu. Default: 0</p>
                </div>
                
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1.5">Kategori</label>
                        <select name="category" id="tool_category" class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-sm font-medium">
                            <option value="Tools Percetakan">Tools Percetakan</option>
                            <option value="Tools AI">Tools AI</option>
                            <option value="Tools Umum">Tools Umum</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1.5">Badge</label>
                        <select name="badge" id="tool_badge" class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-sm font-medium">
                            <option value="NEW">NEW</option>
                            <option value="FREE">FREE</option>
                            <option value="PREMIUM">PREMIUM</option>
                        </select>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1.5">Icon (FontAwesome)</label>
                        <input type="text" name="icon" id="tool_icon" placeholder="fa-wrench" required class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-sm">
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-1.5">Status</label>
                        <select name="status" id="tool_status" class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-sm font-medium">
                            <option value="active">Active (Aktif)</option>
                            <option value="maintenance">Maintenance (Nonaktif)</option>
                            <option value="comingsoon">Coming Soon</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Gradien Warna</label>
                    <select name="color" id="tool_color" class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-sm font-medium">
                        <option value="from-blue-500 to-cyan-400">Blue Cyan</option>
                        <option value="from-emerald-500 to-teal-600">Emerald Teal</option>
                        <option value="from-purple-500 to-indigo-600">Purple Indigo</option>
                        <option value="from-amber-500 to-orange-600">Amber Orange</option>
                        <option value="from-rose-500 to-pink-600">Rose Pink</option>
                        <option value="from-yellow-500 to-amber-600">Yellow Amber</option>
                        <option value="from-cyan-600 to-teal-700">Cyan Teal</option>
                        <option value="from-indigo-600 to-blue-600">Indigo Blue</option>
                    </select>
                </div>

                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-1.5">Deskripsi Singkat</label>
                    <textarea name="desc_text" id="tool_desc" rows="3" required class="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 text-sm transition-all" placeholder="Tulis deskripsi tool..."></textarea>
                </div>
                
                <div class="pt-2">
                    <button type="submit" class="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition shadow-lg shadow-indigo-500/30" id="tool_submit_btn">Simpan Tool</button>
                </div>
            </form>
        </div>
    </div>

    <script>
        // Modal Logic Template
        function openTemplateModal() {
            document.getElementById('tpl_action').value = 'add_template';
            document.getElementById('tpl_id').value = '';
            document.getElementById('tpl_title').value = '';
            document.getElementById('tpl_desc').value = '';
            document.getElementById('tpl_icon').value = 'fa-image';
            document.getElementById('tpl_drive').value = '';
            document.getElementById('templateModalTitle').innerHTML = '<i class="fa-solid fa-layer-group text-blue-600 mr-2"></i> Tambah Template';
            document.getElementById('tpl_submit_btn').textContent = 'Tambah Template';
            
            showModal('templateModal', 'templateModalContent');
        }

        function editTemplate(tpl) {
            document.getElementById('tpl_action').value = 'edit_template';
            document.getElementById('tpl_id').value = tpl.id;
            document.getElementById('tpl_title').value = tpl.title;
            document.getElementById('tpl_desc').value = tpl.desc_text;
            document.getElementById('tpl_icon').value = tpl.icon;
            document.getElementById('tpl_category').value = tpl.category;
            document.getElementById('tpl_badge').value = tpl.badge;
            document.getElementById('tpl_color').value = tpl.color;
            document.getElementById('tpl_drive').value = tpl.driveUrl;
            
            document.getElementById('templateModalTitle').innerHTML = '<i class="fa-solid fa-pen-to-square text-blue-600 mr-2"></i> Edit Template';
            document.getElementById('tpl_submit_btn').textContent = 'Simpan Perubahan';
            
            showModal('templateModal', 'templateModalContent');
        }

        function closeTemplateModal() {
            hideModal('templateModal', 'templateModalContent');
        }

        // Modal Logic Tools
        function openToolModal() {
            document.getElementById('tool_action').value = 'add_tool';
            document.getElementById('tool_id').value = '';
            document.getElementById('tool_title').value = '';
            document.getElementById('tool_desc').value = '';
            document.getElementById('tool_icon').value = 'fa-wrench';
            document.getElementById('tool_path').value = '';
            document.getElementById('tool_sort_order').value = '0';
            document.getElementById('toolModalTitle').innerHTML = '<i class="fa-solid fa-screwdriver-wrench text-indigo-600 mr-2"></i> Tambah Tool Baru';
            document.getElementById('tool_submit_btn').textContent = 'Tambah Tool';
            
            showModal('toolModal', 'toolModalContent');
        }

        function editTool(tpl) {
            document.getElementById('tool_action').value = 'edit_tool';
            document.getElementById('tool_id').value = tpl.id;
            document.getElementById('tool_title').value = tpl.title;
            document.getElementById('tool_desc').value = tpl.desc_text;
            document.getElementById('tool_icon').value = tpl.icon;
            document.getElementById('tool_category').value = tpl.category;
            document.getElementById('tool_badge').value = tpl.badge;
            document.getElementById('tool_color').value = tpl.color;
            document.getElementById('tool_path').value = tpl.path;
            document.getElementById('tool_sort_order').value = tpl.sort_order || '0';
            document.getElementById('tool_status').value = tpl.status;
            
            document.getElementById('toolModalTitle').innerHTML = '<i class="fa-solid fa-pen-to-square text-indigo-600 mr-2"></i> Edit Tool';
            document.getElementById('tool_submit_btn').textContent = 'Simpan Perubahan';
            
            showModal('toolModal', 'toolModalContent');
        }

        function closeToolModal() {
            hideModal('toolModal', 'toolModalContent');
        }

        // Sidebar Toggle Logic
        function toggleSidebar() {
            const sidebar = document.getElementById('admin-sidebar');
            const texts = document.querySelectorAll('.sidebar-text');
            
            if (sidebar.classList.contains('w-64')) {
                // Collapse
                sidebar.classList.remove('w-64');
                sidebar.classList.add('w-[72px]');
                texts.forEach(t => {
                    t.classList.remove('opacity-100');
                    t.classList.add('opacity-0');
                    setTimeout(() => t.classList.add('hidden'), 200);
                });
            } else {
                // Expand
                sidebar.classList.remove('w-[72px]');
                sidebar.classList.add('w-64');
                texts.forEach(t => {
                    t.classList.remove('hidden');
                    // slight delay to allow display block to apply before fading in
                    setTimeout(() => {
                        t.classList.remove('opacity-0');
                        t.classList.add('opacity-100');
                    }, 10);
                });
            }
        }

        function showModal(id, contentId) {
            const modal = document.getElementById(id);
            const content = document.getElementById(contentId);
            modal.classList.remove('hidden');
            setTimeout(() => {
                modal.classList.remove('opacity-0');
                content.classList.remove('scale-95');
            }, 10);
        }

        function hideModal(id, contentId) {
            const modal = document.getElementById(id);
            const content = document.getElementById(contentId);
            modal.classList.add('opacity-0');
            content.classList.add('scale-95');
            setTimeout(() => { modal.classList.add('hidden'); }, 300);
        }

        // Profile Dropdown Logic
        function toggleProfileMenu(event) {
            if (event) event.stopPropagation();
            const dropdown = document.getElementById('profile-dropdown');
            
            if (dropdown.classList.contains('hidden')) {
                dropdown.classList.remove('hidden');
                setTimeout(() => {
                    dropdown.classList.remove('opacity-0', 'scale-95');
                }, 10);
            } else {
                dropdown.classList.add('opacity-0', 'scale-95');
                setTimeout(() => {
                    dropdown.classList.add('hidden');
                }, 200);
            }
        }

        // Close dropdown when clicking outside
        document.addEventListener('click', function(event) {
            const dropdown = document.getElementById('profile-dropdown');
            const profileBtn = document.getElementById('profile-btn');
            
            if (!dropdown.classList.contains('hidden')) {
                if (!profileBtn.contains(event.target) && !dropdown.contains(event.target)) {
                    dropdown.classList.add('opacity-0', 'scale-95');
                    setTimeout(() => {
                        dropdown.classList.add('hidden');
                    }, 200);
                }
            }
        });
    </script>
    <!-- jQuery and DataTables -->
    <script src="https://code.jquery.com/jquery-3.7.0.min.js"></script>
    <link rel="stylesheet" href="https://cdn.datatables.net/1.13.6/css/jquery.dataTables.min.css">
    <script src="https://cdn.datatables.net/1.13.6/js/jquery.dataTables.min.js"></script>
    <script>
        $(document).ready(function() {
            if ($('#table-clients').length) {
                $('#table-clients').DataTable({
                    pageLength: 10,
                    language: {
                        search: "Cari Klien:",
                        lengthMenu: "Tampilkan _MENU_ data",
                        info: "Menampilkan _START_ sampai _END_ dari _TOTAL_ klien",
                        infoEmpty: "Tidak ada klien",
                        zeroRecords: "Klien tidak ditemukan",
                        paginate: {
                            first: "Awal",
                            last: "Akhir",
                            next: "Lanjut",
                            previous: "Kembali"
                        }
                    }
                });
            }
        });
    </script>
</body>
</html>
