<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Secure Password Generator</title>
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Google Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@500;600;700;800&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet">
    <!-- FontAwesome Icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <link rel="stylesheet" href="style.css?v=<?= time(); ?>">
</head>
<body class="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans relative overflow-hidden">
    
    <!-- Background Effects -->
    <div class="fixed inset-0 pointer-events-none z-0">
        <div class="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-rose-600/20 rounded-full blur-[120px]"></div>
        <div class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-red-500/20 rounded-full blur-[120px]"></div>
    </div>

    <!-- Header -->
    <header class="py-6 px-4 z-10 relative border-b border-black/5 bg-slate-50/50 backdrop-blur-md">
        <div class="max-w-4xl mx-auto flex items-center justify-between">
            <a href="../../dashboard" class="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors group">
                <div class="w-8 h-8 rounded-full bg-black/5 border border-black/10 flex items-center justify-center group-hover:bg-rose-500/20 group-hover:border-rose-500/50 transition-all">
                    <i class="fa-solid fa-arrow-left text-sm group-hover:-translate-x-1 transition-transform"></i>
                </div>
                <span class="font-medium text-sm">Kembali ke Dashboard</span>
            </a>
            <div class="flex items-center gap-3">
                <i class="fa-solid fa-shield-halved text-rose-500 text-xl"></i>
                <h1 class="font-heading font-bold text-xl tracking-tight text-slate-900">SecureGen</h1>
            </div>
        </div>
    </header>

    <!-- Main Content -->
    <main class="flex-grow flex items-center justify-center p-4 z-10 relative">
        <div class="w-full max-w-xl glass-panel rounded-3xl p-6 md:p-8 shadow-2xl border border-black/10">
            
            <!-- Title -->
            <div class="text-center mb-8">
                <h2 class="text-3xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-red-600 mb-2">Kata Sandi Militer</h2>
                <p class="text-slate-600 text-sm">Hasilkan sandi acak dengan tingkat entropi tinggi untuk keamanan maksimum.</p>
            </div>

            <!-- Display Area -->
            <div class="relative mb-8 group">
                <div class="bg-white/80 border border-black/10 rounded-2xl p-4 md:p-5 flex items-center justify-between group-hover:border-rose-500/30 transition-colors shadow-inner">
                    <input type="text" id="password-display" readonly value="P@ssw0rd_Gen!2026" 
                        class="bg-transparent w-full text-2xl md:text-3xl font-mono text-slate-900 outline-none selection:bg-rose-500/30 overflow-hidden text-ellipsis whitespace-nowrap">
                    
                    <button id="copy-btn" class="ml-4 flex-shrink-0 w-12 h-12 rounded-xl bg-black/5 hover:bg-rose-500 text-slate-700 hover:text-white flex items-center justify-center transition-all border border-black/10 hover:border-rose-400 shadow-lg" title="Salin Kata Sandi">
                        <i class="fa-regular fa-copy text-xl"></i>
                    </button>
                </div>
                <div id="copy-tooltip" class="absolute -top-10 right-0 bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg opacity-0 transform translate-y-2 transition-all">Tersalin!</div>
            </div>

            <!-- Strength Meter -->
            <div class="mb-8">
                <div class="flex justify-between items-end mb-2">
                    <span class="text-sm font-semibold text-slate-700">Tingkat Keamanan</span>
                    <span id="strength-text" class="text-xs font-bold uppercase tracking-wider text-rose-400">Lemah</span>
                </div>
                <div class="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex gap-1">
                    <div id="strength-bar-1" class="h-full w-1/4 bg-slate-700 transition-all duration-300"></div>
                    <div id="strength-bar-2" class="h-full w-1/4 bg-slate-700 transition-all duration-300"></div>
                    <div id="strength-bar-3" class="h-full w-1/4 bg-slate-700 transition-all duration-300"></div>
                    <div id="strength-bar-4" class="h-full w-1/4 bg-slate-700 transition-all duration-300"></div>
                </div>
                <p id="entropy-text" class="text-right text-[10px] text-slate-500 mt-1.5 font-mono">~ 45 bits of entropy</p>
            </div>

            <!-- Controls -->
            <div class="space-y-6">
                
                <!-- Length Slider -->
                <div>
                    <div class="flex justify-between items-center mb-4">
                        <label class="text-sm font-medium text-slate-700">Panjang Sandi</label>
                        <span id="length-display" class="text-xl font-bold font-mono text-rose-400 bg-rose-500/10 px-3 py-1 rounded-lg border border-rose-500/20">16</span>
                    </div>
                    <input type="range" id="length-slider" min="6" max="64" value="16" class="w-full custom-slider">
                </div>

                <!-- Checkboxes -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label class="custom-checkbox-container">
                        <span class="text-sm font-medium">Huruf Besar (A-Z)</span>
                        <input type="checkbox" id="chk-uppercase" checked>
                        <span class="checkmark"></span>
                    </label>
                    <label class="custom-checkbox-container">
                        <span class="text-sm font-medium">Huruf Kecil (a-z)</span>
                        <input type="checkbox" id="chk-lowercase" checked>
                        <span class="checkmark"></span>
                    </label>
                    <label class="custom-checkbox-container">
                        <span class="text-sm font-medium">Angka (0-9)</span>
                        <input type="checkbox" id="chk-numbers" checked>
                        <span class="checkmark"></span>
                    </label>
                    <label class="custom-checkbox-container">
                        <span class="text-sm font-medium">Simbol (!@#$%)</span>
                        <input type="checkbox" id="chk-symbols" checked>
                        <span class="checkmark"></span>
                    </label>
                </div>

            </div>

            <!-- Generate Button -->
            <button id="generate-btn" class="w-full mt-8 bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-400 hover:to-red-500 text-white font-bold py-4 px-6 rounded-2xl shadow-[0_0_20px_rgba(225,29,72,0.4)] hover:shadow-[0_0_30px_rgba(225,29,72,0.6)] transform hover:-translate-y-1 transition-all flex items-center justify-center gap-3 group">
                <i class="fa-solid fa-arrows-rotate group-hover:rotate-180 transition-transform duration-500"></i>
                <span class="tracking-wide">Hasilkan Sandi Baru</span>
            </button>
            
        </div>
    </main>

    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>


