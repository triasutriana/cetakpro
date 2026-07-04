<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Image Compressor Pro</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'sans-serif'],
                    },
                    colors: {
                        brand: {
                            50: '#f0f9ff',
                            100: '#e0f2fe',
                            500: '#0ea5e9',
                            600: '#0284c7',
                            900: '#0c4a6e',
                        }
                    }
                }
            }
        }
    </script>
    <link rel="stylesheet" href="style.css?v=<?= time(); ?>">
</head>
<body class="bg-slate-50 text-slate-900 min-h-screen flex flex-col">
    <!-- Navbar -->
    <nav class="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600">
                <i class="fa-solid fa-compress text-lg"></i>
            </div>
            <div>
                <h1 class="font-bold text-slate-900 leading-tight">Image Compressor Pro</h1>
                <p class="text-xs text-slate-500">Powered by Tinify API</p>
            </div>
        </div>
        <a href="../../web-6/index.html" class="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors font-medium text-sm">
            <i class="fa-solid fa-house"></i>
            <span>Kembali ke Hub</span>
        </a>
    </nav>

    <!-- Main Content -->
    <main class="flex-1 max-w-4xl w-full mx-auto p-6 md:p-12 flex flex-col items-center justify-center">
        
        <div class="w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-8 md:p-12 text-center transition-all duration-300" id="drop-zone">
            <div class="max-w-md mx-auto pointer-events-none">
                <div class="w-20 h-20 bg-brand-50 rounded-full flex items-center justify-center mx-auto mb-6 text-brand-500 shadow-inner transition-transform duration-300" id="drop-icon">
                    <i class="fa-solid fa-cloud-arrow-up text-3xl"></i>
                </div>
                
                <h2 class="text-2xl font-bold text-slate-900 mb-2">Unggah Gambar</h2>
                <p class="text-slate-500 mb-8">Tarik dan lepas file JPG, PNG, atau WebP di sini, atau klik untuk memilih file.</p>
                
            </div>
            <input type="file" id="file-input" class="hidden" accept="image/jpeg, image/png, image/webp" />
            <button onclick="document.getElementById('file-input').click()" class="bg-brand-600 hover:bg-brand-500 text-white px-8 py-3.5 rounded-xl font-semibold transition-all shadow-md shadow-brand-500/20 active:scale-95 relative z-10">
                Pilih File Gambar
            </button>
        </div>

        <!-- Processing State -->
        <div id="loading-state" class="hidden w-full max-w-md mt-8 bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center">
            <i class="fa-solid fa-circle-notch fa-spin text-4xl text-brand-500 mb-4"></i>
            <h3 class="font-bold text-slate-800 text-lg">Mengompresi Gambar...</h3>
            <p class="text-slate-500 text-sm mt-1">Sistem sedang memproses gambar melalui API Tinify.</p>
        </div>

        <!-- Result State -->
        <div id="result-state" class="hidden w-full max-w-2xl mt-8 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div class="p-6 border-b border-slate-100 flex items-center gap-4 bg-emerald-50/50">
                <div class="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                    <i class="fa-solid fa-check text-xl"></i>
                </div>
                <div>
                    <h3 class="font-bold text-emerald-900 text-lg">Kompresi Berhasil!</h3>
                    <p class="text-emerald-700 text-sm" id="result-savings">Anda menghemat --% ukuran file.</p>
                </div>
            </div>
            
            <div class="p-6 grid grid-cols-2 gap-6">
                <!-- Original -->
                <div class="bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <p class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Ukuran Awal</p>
                    <p class="text-2xl font-black text-slate-800" id="size-original">--</p>
                </div>
                
                <!-- Compressed -->
                <div class="bg-brand-50 p-4 rounded-xl border border-brand-100">
                    <p class="text-xs font-bold uppercase tracking-wider text-brand-600/70 mb-1">Ukuran Baru</p>
                    <p class="text-2xl font-black text-brand-600" id="size-compressed">--</p>
                </div>
            </div>
            
            <div class="p-6 pt-0 flex justify-end gap-3">
                <button id="btn-reset" class="px-6 py-2.5 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition-colors">
                    Kompres Lagi
                </button>
                <a id="btn-download" href="#" target="_blank" class="px-6 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-semibold shadow-md shadow-brand-500/20 transition-all flex items-center gap-2">
                    <i class="fa-solid fa-download"></i> Unduh Hasil
                </a>
            </div>
        </div>

    </main>

    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>

