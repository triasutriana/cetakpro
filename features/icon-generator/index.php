<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Lucide Icon Generator</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
    
    <!-- Lucide icons script -->
    <script src="https://unpkg.com/lucide@latest"></script>

    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'sans-serif'],
                    },
                    colors: {
                        brand: {
                            50: '#fdf4ff',
                            100: '#fae8ff',
                            500: '#d946ef',
                            600: '#c026d3',
                            900: '#701a75',
                        }
                    }
                }
            }
        }
    </script>
    <style>
        /* Custom scrollbar */
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
        
        .icon-card { transition: all 0.2s; }
        .icon-card:hover { transform: translateY(-2px); box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05); border-color: #f5d0fe; }
        
        .lucide { transition: all 0.2s ease-out; }
    </style>
</head>
<body class="bg-slate-50 text-slate-900 min-h-screen flex flex-col overflow-hidden">
    <!-- Navbar -->
    <nav class="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-20 shrink-0">
        <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600">
                <i class="fa-solid fa-icons text-lg"></i>
            </div>
            <div>
                <h1 class="font-bold text-slate-900 leading-tight">Lucide Icon Generator</h1>
                <p class="text-xs text-slate-500">1000+ Ikon Vektor Premium</p>
            </div>
        </div>
        <a href="../../dashboard" class="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors font-medium text-sm">
            <i class="fa-solid fa-house"></i>
            <span class="hidden sm:inline">Kembali</span>
        </a>
    </nav>

    <!-- App Container -->
    <div class="flex-1 flex overflow-hidden">
        
        <!-- Sidebar Controls -->
        <aside class="w-80 bg-white border-r border-slate-200 flex flex-col z-10 shrink-0 overflow-y-auto">
            <div class="p-6 space-y-8">
                <!-- Color -->
                <div>
                    <label class="block text-sm font-semibold text-slate-700 mb-3">Warna Ikon</label>
                    <div class="flex gap-3">
                        <input type="color" id="colorPicker" value="#0f172a" class="w-10 h-10 rounded cursor-pointer border-0 p-0 shadow-sm">
                        <input type="text" id="colorHex" value="#0f172a" class="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 text-sm font-medium focus:ring-2 focus:ring-brand-500 focus:outline-none uppercase">
                    </div>
                </div>

                <!-- Size -->
                <div>
                    <div class="flex justify-between mb-3">
                        <label class="block text-sm font-semibold text-slate-700">Ukuran Dasar</label>
                        <span id="sizeVal" class="text-xs font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded">24px</span>
                    </div>
                    <input type="range" id="sizeSlider" min="16" max="128" value="24" class="w-full accent-brand-500">
                </div>

                <!-- Stroke Width -->
                <div>
                    <div class="flex justify-between mb-3">
                        <label class="block text-sm font-semibold text-slate-700">Ketebalan Garis</label>
                        <span id="strokeVal" class="text-xs font-bold text-brand-600 bg-brand-50 px-2 py-0.5 rounded">2.0</span>
                    </div>
                    <input type="range" id="strokeSlider" min="0.5" max="4.0" step="0.25" value="2" class="w-full accent-brand-500">
                </div>
                
                <div class="pt-6 border-t border-slate-100">
                    <p class="text-xs text-slate-500 leading-relaxed">
                        Tip: Klik salah satu ikon di sebelah kanan untuk menyalin kode SVG, men-download file SVG, atau men-download format PNG.
                    </p>
                </div>
            </div>
        </aside>

        <!-- Main Content (Grid) -->
        <main class="flex-1 flex flex-col bg-slate-50 overflow-hidden relative">
            <!-- Search Bar -->
            <div class="p-6 pb-2 shrink-0">
                <div class="relative max-w-2xl mx-auto">
                    <i class="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
                    <input type="text" id="searchInput" placeholder="Cari ikon... (contoh: user, home, setting)" class="w-full bg-white border border-slate-200 rounded-xl py-3.5 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 shadow-sm">
                </div>
            </div>
            
            <div class="px-6 py-2 shrink-0 flex justify-between items-center max-w-7xl mx-auto w-full">
                <span id="resultCount" class="text-sm font-semibold text-slate-500">Memuat ikon...</span>
            </div>

            <!-- Grid -->
            <div class="flex-1 overflow-y-auto p-6 pt-2">
                <div id="iconsGrid" class="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4 pb-20 max-w-7xl mx-auto">
                    <!-- Icons rendered here -->
                </div>
            </div>
        </main>
    </div>

    <!-- Modal Download -->
    <div id="downloadModal" class="fixed inset-0 bg-slate-900/40 hidden z-50 flex items-center justify-center backdrop-blur-sm p-4 opacity-0 transition-opacity duration-200">
        <div class="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden transform scale-95 transition-transform duration-200" id="downloadModalContent">
            <div class="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 class="font-bold text-lg text-slate-800" id="modalIconName">Icon Name</h3>
                <button id="closeModalBtn" class="text-slate-400 hover:text-rose-500 hover:bg-rose-50 w-8 h-8 rounded-full transition-colors flex items-center justify-center"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="p-8 flex items-center justify-center bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAMUlEQVQ4T2NkYGAQYcAP3uCTZhw1gGGYhAGBZIA/GPeBOTKEB33QADLwH61EBw3+AABMpgPz0V2T+wAAAABJRU5ErkJggg==')]">
                <div id="modalPreviewBox" class="flex items-center justify-center p-6 bg-white/50 backdrop-blur-sm rounded-xl shadow-sm border border-slate-100 min-h-[120px] min-w-[120px]">
                    <!-- SVG injected here -->
                </div>
            </div>
            <div class="p-6 space-y-3 bg-white border-t border-slate-100">
                <button id="btnCopySvg" class="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition-colors">
                    <i class="fa-regular fa-copy"></i> Copy SVG Code
                </button>
                <div class="grid grid-cols-2 gap-3">
                    <button id="btnDownloadSvg" class="flex items-center justify-center gap-2 py-2.5 px-4 bg-brand-50 hover:bg-brand-100 text-brand-700 font-semibold rounded-xl transition-colors">
                        <i class="fa-solid fa-download"></i> SVG
                    </button>
                    <button id="btnDownloadPng" class="flex items-center justify-center gap-2 py-2.5 px-4 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl shadow-md shadow-brand-500/20 transition-colors">
                        <i class="fa-solid fa-image"></i> PNG
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- Notification Toast -->
    <div id="toast" class="fixed bottom-6 right-6 bg-slate-900 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-3 transform translate-y-20 opacity-0 transition-all duration-300 z-50">
        <i class="fa-solid fa-circle-check text-green-400"></i>
        <span id="toastMsg" class="font-medium text-sm">Disalin ke clipboard</span>
    </div>

    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>

