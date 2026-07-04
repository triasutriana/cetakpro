<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Text Case Converter & Formatter Pro</title>
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Google Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@500;600;700;800&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet">
    <!-- FontAwesome Icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <link rel="stylesheet" href="style.css?v=<?= time(); ?>">
</head>
<body class="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans relative overflow-x-hidden">
    
    <!-- Background Effects -->
    <div class="fixed inset-0 pointer-events-none z-0">
        <div class="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-amber-500/10 rounded-full blur-[120px]"></div>
        <div class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-orange-500/10 rounded-full blur-[120px]"></div>
    </div>

    <!-- Header -->
    <header class="py-6 px-4 z-10 relative border-b border-black/5 bg-slate-50/50 backdrop-blur-md">
        <div class="max-w-6xl mx-auto flex items-center justify-between">
            <a href="../../dashboard" class="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors group">
                <div class="w-8 h-8 rounded-full bg-black/5 border border-black/10 flex items-center justify-center group-hover:bg-amber-500/20 group-hover:border-amber-500/50 transition-all">
                    <i class="fa-solid fa-arrow-left text-sm group-hover:-translate-x-1 transition-transform"></i>
                </div>
                <span class="font-medium text-sm hidden md:inline">Kembali ke Dashboard</span>
            </a>
            <div class="flex items-center gap-3">
                <i class="fa-solid fa-text-width text-amber-500 text-xl"></i>
                <h1 class="font-heading font-bold text-xl tracking-tight text-slate-900">TextFormatter</h1>
            </div>
        </div>
    </header>

    <!-- Main Content -->
    <main class="flex-grow p-4 z-10 relative">
        <div class="max-w-5xl mx-auto">
            
            <div class="text-center mb-8 mt-4">
                <h2 class="text-3xl md:text-4xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-orange-600 mb-3">Perapi Teks Otomatis</h2>
                <p class="text-slate-600 text-sm md:text-base max-w-2xl mx-auto">Rapikan dokumen Anda dalam sekali klik. Ubah kapitalisasi, bersihkan spasi yang berantakan, dan perbaiki susunan paragraf seketika.</p>
            </div>

            <!-- Toast Notification -->
            <div id="toast" class="fixed top-24 left-1/2 -translate-x-1/2 bg-slate-900 text-white font-bold px-6 py-3 rounded-full shadow-2xl transform -translate-y-24 opacity-0 transition-all duration-300 z-50 flex items-center gap-3">
                <i class="fa-solid fa-circle-check text-green-400"></i> <span id="toast-msg">Teks berhasil disalin!</span>
            </div>

            <div class="glass-panel rounded-3xl p-6 md:p-8 shadow-2xl border border-black/10">
                
                <!-- Action Bar Top -->
                <div class="flex flex-wrap items-center justify-between gap-4 mb-4">
                    <div class="text-sm font-semibold text-slate-700 flex items-center gap-2">
                        <i class="fa-solid fa-align-left text-amber-500"></i> Area Teks
                    </div>
                    <div class="flex items-center gap-2">
                        <span id="char-count" class="text-xs font-mono font-medium bg-slate-200 text-slate-600 px-3 py-1 rounded-full">0 Karakter</span>
                        <span id="word-count" class="text-xs font-mono font-medium bg-slate-200 text-slate-600 px-3 py-1 rounded-full">0 Kata</span>
                    </div>
                </div>

                <!-- Text Area -->
                <div class="relative group">
                    <textarea id="text-input" class="w-full h-80 bg-white border border-black/10 focus:border-amber-500/50 rounded-2xl p-6 text-slate-900 outline-none resize-y leading-relaxed text-base md:text-lg shadow-inner transition-colors" placeholder="Ketik atau paste teks Anda di sini..."></textarea>
                    
                    <!-- Floating Quick Actions -->
                    <div class="absolute bottom-4 right-4 flex gap-2">
                        <button id="btn-clear" class="bg-white/80 hover:bg-red-50 text-red-500 border border-black/10 shadow-sm p-3 rounded-xl transition-colors tooltip" data-tooltip="Hapus Semua">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                        <button id="btn-copy" class="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-lg p-3 px-6 rounded-xl transition-all flex items-center gap-2 font-bold">
                            <i class="fa-solid fa-copy"></i> Salin Teks
                        </button>
                    </div>
                </div>

                <!-- Action Buttons Container -->
                <div class="mt-8 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    
                    <!-- Formatting Buttons -->
                    <button class="action-btn" data-action="upper" title="Ubah menjadi HURUF BESAR SEMUA">
                        <span class="text-lg font-bold font-serif mb-1 leading-none">AB</span>
                        UPPERCASE
                    </button>
                    
                    <button class="action-btn" data-action="lower" title="Ubah menjadi huruf kecil semua">
                        <span class="text-lg font-bold font-serif mb-1 leading-none">ab</span>
                        lowercase
                    </button>
                    
                    <button class="action-btn" data-action="title" title="Kapitalisasi Awal Setiap Kata">
                        <span class="text-lg font-bold font-serif mb-1 leading-none">Ab</span>
                        Title Case
                    </button>
                    
                    <button class="action-btn" data-action="sentence" title="Kapitalisasi Awal Setiap Kalimat">
                        <span class="text-lg font-bold font-serif mb-1 leading-none">Aa.</span>
                        Sentence case
                    </button>

                    <!-- Cleaner Buttons -->
                    <button class="action-btn" data-action="spaces" title="Hapus Spasi Ganda Berlebih">
                        <i class="fa-solid fa-compress text-lg mb-1"></i>
                        Hapus Spasi
                    </button>

                    <button class="action-btn" data-action="lines" title="Hapus Baris Kosong">
                        <i class="fa-solid fa-down-left-and-up-right-to-center text-lg mb-1"></i>
                        Hapus Baris
                    </button>

                </div>

            </div>
        </div>
    </main>

    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>


