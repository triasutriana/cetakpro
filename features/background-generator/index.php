<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>High-Res Background Generator</title>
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
                            50: '#f0fdf4',
                            100: '#dcfce7',
                            500: '#22c55e',
                            600: '#16a34a',
                            900: '#14532d',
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
    <nav class="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600">
                <i class="fa-solid fa-mountain-sun text-lg"></i>
            </div>
            <div>
                <h1 class="font-bold text-slate-900 leading-tight">Background Generator</h1>
                <p class="text-xs text-slate-500 flex items-center gap-1">
                    Powered by <i class="fa-brands fa-unsplash"></i> Unsplash
                </p>
            </div>
        </div>
        <a href="../../dashboard" class="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors font-medium text-sm">
            <i class="fa-solid fa-house"></i>
            <span class="hidden sm:inline">Kembali</span>
        </a>
    </nav>

    <!-- Header / Search -->
    <header class="bg-white border-b border-slate-200 py-12 px-6">
        <div class="max-w-4xl mx-auto text-center">
            <h2 class="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">Temukan Wallpaper Memukau</h2>
            <p class="text-slate-500 mb-8 max-w-2xl mx-auto">Cari dan unduh jutaan gambar latar belakang beresolusi tinggi secara gratis untuk proyek desain, presentasi, atau desktop Anda.</p>
            
            <form id="searchForm" class="relative max-w-2xl mx-auto mb-6 flex shadow-lg rounded-full overflow-hidden border border-slate-200 focus-within:ring-2 focus-within:ring-brand-500 focus-within:border-transparent transition-all">
                <div class="flex items-center pl-5 bg-white text-slate-400">
                    <i class="fa-solid fa-magnifying-glass"></i>
                </div>
                <input type="text" id="searchInput" placeholder="Cari latar belakang... (misal: forest, abstract, dark)" class="w-full py-4 px-4 outline-none text-slate-700 bg-white placeholder-slate-400" required>
                <button type="submit" class="bg-slate-900 hover:bg-slate-800 text-white px-8 py-4 font-semibold transition-colors">
                    Cari
                </button>
            </form>
            
            <!-- Quick Tags -->
            <div class="flex flex-wrap items-center justify-center gap-2" id="quickTags">
                <button class="tag-btn active" data-q="">Terbaru</button>
                <button class="tag-btn" data-q="nature wallpaper">Nature</button>
                <button class="tag-btn" data-q="dark abstract">Dark</button>
                <button class="tag-btn" data-q="texture background">Textures</button>
                <button class="tag-btn" data-q="minimalist">Minimalist</button>
                <button class="tag-btn" data-q="architecture">Architecture</button>
                <button class="tag-btn" data-q="technology">Tech</button>
            </div>
        </div>
    </header>

    <!-- Main Content -->
    <main class="flex-1 max-w-[1600px] w-full mx-auto p-6 md:p-8">
        
        <div id="statusIndicator" class="text-center py-8">
            <i class="fa-solid fa-circle-notch fa-spin text-3xl text-brand-500 mb-3"></i>
            <p class="text-slate-500 font-medium">Memuat gambar menakjubkan...</p>
        </div>
        
        <div id="errorMessage" class="hidden text-center py-12 max-w-lg mx-auto">
            <div class="w-16 h-16 rounded-full bg-rose-100 flex items-center justify-center text-rose-500 mx-auto mb-4">
                <i class="fa-solid fa-triangle-exclamation text-2xl"></i>
            </div>
            <h3 class="text-lg font-bold text-slate-800 mb-2">Terjadi Kesalahan</h3>
            <p class="text-slate-500" id="errorText">Gagal mengambil gambar dari Unsplash. Mungkin limit API tercapai atau koneksi terputus.</p>
        </div>

        <!-- Result Header -->
        <div id="resultHeader" class="w-full mb-6 hidden">
            <h3 class="font-bold text-slate-800 text-lg">Hasil Pencarian</h3>
            <p class="text-xs text-slate-500">Klik gambar untuk melihat resolusi penuh</p>
        </div>

        <!-- 3-Column Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6" id="imageGrid">
            <!-- Images injected via JS -->
        </div>

        <div class="w-full flex justify-center mt-10 mb-8 hidden" id="loadMoreContainer">
            <button id="btnGenerateAgain" class="bg-white border-2 border-slate-200 hover:border-brand-500 hover:text-brand-600 text-slate-700 px-8 py-3.5 rounded-2xl font-bold transition-all shadow-sm flex items-center gap-3 group">
                <i class="fa-solid fa-dice group-hover:rotate-180 transition-transform duration-500 text-brand-500"></i> Belum cocok? Buat Lagi
            </button>
        </div>
    </main>

    <!-- Fullscreen Modal Preview -->
    <div id="previewModal" class="fixed inset-0 bg-slate-900/90 z-50 hidden opacity-0 transition-opacity duration-300 backdrop-blur-md flex flex-col">
        <!-- Toolbar -->
        <div class="p-4 flex justify-between items-center bg-gradient-to-b from-black/50 to-transparent">
            <!-- Author Info -->
            <div class="flex items-center gap-3">
                <img src="" alt="Author" id="modalAuthorImg" class="w-10 h-10 rounded-full border border-white/20">
                <div>
                    <a href="#" target="_blank" id="modalAuthorName" class="text-white font-semibold hover:underline">Author Name</a>
                    <p class="text-white/70 text-xs">di <a href="https://unsplash.com/?utm_source=super_tools&utm_medium=referral" target="_blank" class="hover:underline">Unsplash</a></p>
                </div>
            </div>
            <!-- Actions -->
            <div class="flex items-center gap-3">
                <div class="relative group">
                    <button class="bg-brand-500 hover:bg-brand-400 text-white px-5 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2">
                        <i class="fa-solid fa-download"></i> Unduh
                    </button>
                    <!-- Dropdown Resolutions -->
                    <div class="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden hidden group-hover:block opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onclick="downloadImage('regular')" class="w-full text-left px-4 py-3 hover:bg-slate-50 text-sm border-b border-slate-50 font-medium">
                            Resolusi Standar <span class="block text-xs text-slate-400 font-normal mt-0.5">~1080px (Cepat)</span>
                        </button>
                        <button onclick="downloadImage('full')" class="w-full text-left px-4 py-3 hover:bg-slate-50 text-sm font-medium">
                            Resolusi Penuh (HD/4K) <span class="block text-xs text-slate-400 font-normal mt-0.5">Sesuai file asli</span>
                        </button>
                    </div>
                </div>
                <button id="closeModalBtn" class="w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors">
                    <i class="fa-solid fa-xmark text-xl"></i>
                </button>
            </div>
        </div>
        <!-- Image Container -->
        <div class="flex-1 p-4 flex items-center justify-center overflow-hidden relative min-h-0 w-full">
            <!-- Loader inside image -->
            <div id="modalLoader" class="absolute inset-0 flex items-center justify-center z-0">
                <i class="fa-solid fa-circle-notch fa-spin text-white text-4xl"></i>
            </div>
            <img src="" id="modalImg" class="max-w-full max-h-full object-contain rounded-lg shadow-2xl opacity-0 transition-opacity duration-300 relative z-10">
        </div>
    </div>

    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>

