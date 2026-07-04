<?php
// auth/check_auth.php
// Pastikan session sudah dimulai sebelum file ini dipanggil
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

if (!isset($_SESSION['user_id'])) {
    // Jika belum login, tendang ke halaman login
    // Karena file ini akan di-include dari berbagai path (misal features/image-generator/index.php)
    // kita gunakan absolute URL atau path yang aman.
    $protocol = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? "https" : "http";
    $host = $_SERVER['HTTP_HOST'];
    $baseUrl = $protocol . "://" . $host . "/index.php"; // Sesuaikan jika ada subfolder
    
    // Namun untuk mencegah error subfolder, kita bisa menggunakan script location
    echo "<script>window.location.href='/index';</script>";
    exit;
}

require_once __DIR__ . '/../config/database.php';
try {
    $uri = $_SERVER['REQUEST_URI'];
    $stmtTrack = $pdo->prepare("UPDATE users SET current_activity = :act, last_activity_time = NOW() WHERE id = :id");
    $stmtTrack->execute(['act' => $uri, 'id' => $_SESSION['user_id']]);
} catch (Exception $e) {}

// Jika pengguna adalah akun demo, inject script global untuk mencegat klik tombol eksekusi
if (!defined('IS_API') && isset($_SESSION['plan']) && $_SESSION['plan'] === 'demo') {
    echo "<script>
    document.addEventListener('DOMContentLoaded', function() {
        if (!document.getElementById('demo-modal')) {
            const modalHtml = `
            <div id='demo-modal' class='fixed inset-0 z-[100] hidden' style='font-family:\"Inter\", sans-serif;'>
                <div class='fixed inset-0 bg-slate-900/50 backdrop-blur-sm' onclick='document.getElementById(\"demo-modal\").classList.add(\"hidden\")'></div>
                <div class='fixed inset-0 flex items-center justify-center p-4'>
                    <div class='bg-white rounded-2xl shadow-xl w-full max-w-md flex flex-col overflow-hidden relative transform transition-all text-center'>
                        <div class='p-8'>
                            <div class='w-20 h-20 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-5'>
                                <i class='fa-solid fa-lock text-4xl'></i>
                            </div>
                            <h3 class='text-2xl font-bold text-slate-800 mb-2'>Hanya Mode Tampilan Lengkap</h3>
                            <p class='text-slate-600 text-sm mb-6 leading-relaxed'>
                                Halo kak! 👋 Saat ini Anda sedang mengeksplorasi menggunakan akun Demo. Untuk bisa mengeksekusi semua alat cerdas ini dan mengunduh template siap pakai, yuk upgrade ke paket berbayar sekarang!
                                <br><br>
                                <span class='font-bold text-slate-700'>Nikmati akses lifetime tanpa biaya langganan bulanan maupun tahunan, dan pastinya selalu dapat update terbaru!</span>
                            </p>
                            <div class='space-y-3'>
                                <a href='https://wa.me/62895602488558?text=Halo%20Admin%20CetakPro,%20saya%20tertarik%20untuk%20upgrade%20akun' target='_blank' class='block w-full bg-[#25D366] hover:bg-[#128C7E] text-white font-semibold py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2'>
                                    <i class='fa-brands fa-whatsapp text-lg'></i> Hubungi Admin via WhatsApp
                                </a>
                                <a href='https://lynk.id/gallerycreative' target='_blank' class='block w-full bg-[#0c4a6e] hover:bg-[#072d42] text-white font-semibold py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2'>
                                    <i class='fa-solid fa-cart-shopping text-lg'></i> Beli Otomatis di Sini
                                </a>
                            </div>
                        </div>
                        <button onclick='document.getElementById(\"demo-modal\").classList.add(\"hidden\")' class='absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors'>
                            <i class='fa-solid fa-xmark text-xl'></i>
                        </button>
                    </div>
                </div>
            </div>`;
            document.body.insertAdjacentHTML('beforeend', modalHtml);
        }

        document.addEventListener('click', function(e) {
            const target = e.target.closest('button, a, input[type=\"submit\"]');
            if (target) {
                const text = target.innerText ? target.innerText.toLowerCase() : '';
                const val = target.value ? target.value.toLowerCase() : '';
                const id = target.id ? target.id.toLowerCase() : '';
                const name = target.name ? target.name.toLowerCase() : '';
                
                const keywords = ['export', 'generate', 'unduh', 'download', 'upload', 'simpan', 'buat', 'cetak', 'proses'];
                let shouldBlock = false;
                
                if (target.closest('#demo-modal') || target.closest('aside') || target.classList.contains('filter-btn') || target.classList.contains('tool-card') || target.closest('header')) return;
                
                if (target.tagName.toLowerCase() === 'input' && target.type === 'submit') shouldBlock = true;
                
                keywords.forEach(kw => {
                    if (text.includes(kw) || val.includes(kw) || id.includes(kw) || name.includes(kw)) shouldBlock = true;
                });
                
                if (target.tagName.toLowerCase() === 'a' && target.hasAttribute('download')) shouldBlock = true;

                if (shouldBlock) {
                    e.preventDefault();
                    e.stopPropagation();
                    document.getElementById('demo-modal').classList.remove('hidden');
                }
            }
        }, true);
    });
    </script>";
}
?>
