<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Ornament Generator</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
    
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Outfit', 'sans-serif'],
                    },
                    colors: {
                        brand: {
                            50: '#fff7ed',
                            100: '#ffedd5',
                            500: '#f97316',
                            600: '#ea580c',
                            900: '#7c2d12',
                        }
                    }
                }
            }
        }
    </script>
    <style>
        .ornament-card {
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .ornament-card:hover {
            transform: translateY(-4px) scale(1.02);
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
            border-color: #fdba74; /* orange-300 */
        }
        
        /* Pattern background */
        .bg-pattern {
            background-color: #f8fafc;
            background-image: radial-gradient(#cbd5e1 1px, transparent 1px);
            background-size: 20px 20px;
        }
    </style>
</head>
<body class="bg-slate-50 text-slate-900 min-h-screen flex flex-col font-sans">
    <!-- Navbar -->
    <nav class="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center text-brand-600">
                <i class="fa-solid fa-leaf text-lg"></i>
            </div>
            <div>
                <h1 class="font-bold text-slate-900 leading-tight">Ornament Generator</h1>
                <p class="text-xs text-slate-500 flex items-center gap-1">
                    Powered by Pixabay API
                </p>
            </div>
        </div>
        <a href="../../dashboard" class="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors font-medium text-sm">
            <i class="fa-solid fa-house"></i>
            <span class="hidden sm:inline">Kembali</span>
        </a>
    </nav>

    <!-- Main App -->
    <main class="flex-1 max-w-4xl w-full mx-auto p-6 md:p-8 flex flex-col items-center">
        
        <!-- Header & Input -->
        <div class="w-full text-center mt-4 md:mt-8 mb-10">
            <h2 class="text-3xl md:text-4xl font-extrabold text-slate-900 mb-3 tracking-tight">Cari Ornamen & Dekorasi</h2>
            <p class="text-slate-500 mb-8 max-w-md mx-auto text-sm">Ketik jenis ornamen atau gambar yang Anda butuhkan, dan kami akan membuatkan 4 pilihan terbaik untuk Anda.</p>
            
            <form id="searchForm" class="relative max-w-xl mx-auto flex shadow-xl shadow-brand-500/5 rounded-2xl overflow-hidden border-2 border-white focus-within:border-brand-300 transition-all bg-white group">
                <div class="flex items-center pl-5 text-slate-400 group-focus-within:text-brand-500 transition-colors">
                    <i class="fa-solid fa-wand-magic-sparkles"></i>
                </div>
                <input type="text" id="searchInput" placeholder="Contoh: mandala, floral border, islamic pattern..." class="w-full py-4 px-4 outline-none text-slate-800 bg-transparent font-medium" required>
                <button type="submit" class="bg-brand-600 hover:bg-brand-500 text-white px-8 py-4 font-bold transition-colors">
                    Cari
                </button>
            </form>
        </div>

        <!-- Initial/Loading/Error State -->
        <div id="stateContainer" class="w-full flex flex-col items-center justify-center py-16 bg-white rounded-3xl border border-slate-200 border-dashed mb-8">
            <div id="stateInitial" class="text-center">
                <div class="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300 border border-slate-100">
                    <i class="fa-solid fa-shapes text-3xl"></i>
                </div>
                <p class="text-slate-400 font-medium">Hasil akan muncul di sini</p>
            </div>
            
            <div id="stateLoading" class="text-center hidden">
                <div class="w-16 h-16 border-4 border-brand-100 border-t-brand-500 rounded-full animate-spin mx-auto mb-4"></div>
                <p class="text-slate-600 font-bold animate-pulse">Mencari Gambar...</p>
                <p class="text-xs text-slate-400 mt-1">Mengambil data dari Pixabay</p>
            </div>
            
            <div id="stateError" class="text-center hidden">
                <div class="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100">
                    <i class="fa-solid fa-triangle-exclamation text-2xl"></i>
                </div>
                <p class="text-slate-800 font-bold mb-1">Gagal Menemukan</p>
                <p class="text-sm text-slate-500" id="errorMsg">Coba kata kunci lain atau periksa koneksi Anda.</p>
            </div>
        </div>

        <!-- Result Grid (2x2) -->
        <div id="resultContainer" class="w-full hidden flex-col items-center">
            
            <div class="w-full flex justify-between items-end mb-4 px-2">
                <div>
                    <h3 class="font-bold text-slate-800 text-lg">Hasil: "<span id="resultQuery" class="text-brand-600"></span>"</h3>
                    <p class="text-xs text-slate-500">Klik gambar untuk resolusi penuh</p>
                </div>
            </div>

            <!-- Grid -->
            <div class="w-full grid grid-cols-1 sm:grid-cols-2 gap-6" id="ornamentGrid">
                <!-- Generated from JS -->
            </div>
            
            <!-- Generate Again Button -->
            <div class="mt-10 mb-8 w-full flex justify-center">
                <button id="btnGenerateAgain" class="bg-white border-2 border-slate-200 hover:border-slate-300 hover:shadow-md text-slate-700 px-8 py-3.5 rounded-2xl font-bold transition-all flex items-center gap-3 group">
                    <i class="fa-solid fa-dice group-hover:rotate-180 transition-transform duration-500 text-brand-500"></i> 
                    Belum cocok? Buat Lagi
                </button>
            </div>
        </div>
    </main>

    <!-- Modal Preview -->
    <div id="previewModal" class="fixed inset-0 bg-slate-900/80 z-50 hidden opacity-0 transition-opacity duration-300 flex items-center justify-center p-4 backdrop-blur-sm">
        <div class="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col transform scale-95 transition-transform duration-300" id="modalContent">
            <!-- Header -->
            <div class="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <div class="flex items-center gap-2 text-sm text-slate-500 font-medium">
                    <i class="fa-brands fa-pixabay text-xl text-slate-700"></i> Pixabay
                </div>
                <button id="closeModalBtn" class="w-8 h-8 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-600 flex items-center justify-center transition-colors">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>
            
            <!-- Image Area -->
            <div class="bg-pattern p-8 flex items-center justify-center min-h-[300px] relative">
                <img id="modalImg" src="" alt="Ornament" class="max-w-full max-h-[50vh] object-contain drop-shadow-xl z-10 hidden">
                <div id="modalImgLoader" class="absolute inset-0 flex items-center justify-center text-brand-500">
                    <i class="fa-solid fa-circle-notch fa-spin text-3xl"></i>
                </div>
            </div>
            
            <!-- Footer & Actions -->
            <div class="p-6 bg-white flex flex-col sm:flex-row justify-between items-center gap-4 border-t border-slate-100">
                <div class="text-sm">
                    <p class="font-bold text-slate-800" id="modalAuthor">Author Name</p>
                    <p class="text-slate-500 text-xs mt-0.5" id="modalDims">Dimensi: 0x0</p>
                </div>
                <div class="flex w-full sm:w-auto gap-3">
                    <a id="btnPixabayLink" href="#" target="_blank" class="flex-1 sm:flex-none justify-center bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-2.5 rounded-xl font-semibold transition-colors flex items-center gap-2 text-sm">
                        <i class="fa-solid fa-arrow-up-right-from-square"></i> Pixabay
                    </a>
                    <button id="btnDownload" class="flex-1 sm:flex-none justify-center bg-brand-600 hover:bg-brand-500 text-white px-6 py-2.5 rounded-xl font-bold shadow-md shadow-brand-500/20 transition-all flex items-center gap-2 text-sm">
                        <i class="fa-solid fa-download"></i> Unduh Gambar
                    </button>
                </div>
            </div>
        </div>
    </div>

    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>

