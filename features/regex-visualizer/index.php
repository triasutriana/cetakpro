<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Regex Visualizer & Tester</title>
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
        <div class="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-amber-600/10 rounded-full blur-[120px]"></div>
        <div class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-red-500/10 rounded-full blur-[120px]"></div>
    </div>

    <!-- Header -->
    <header class="py-6 px-4 z-10 relative border-b border-black/5 bg-slate-50/50 backdrop-blur-md">
        <div class="max-w-5xl mx-auto flex items-center justify-between">
            <a href="../../dashboard" class="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors group">
                <div class="w-8 h-8 rounded-full bg-black/5 border border-black/10 flex items-center justify-center group-hover:bg-amber-500/20 group-hover:border-amber-500/50 transition-all">
                    <i class="fa-solid fa-arrow-left text-sm group-hover:-translate-x-1 transition-transform"></i>
                </div>
                <span class="font-medium text-sm">Kembali ke Dashboard</span>
            </a>
            <div class="flex items-center gap-3">
                <i class="fa-solid fa-code text-amber-500 text-xl"></i>
                <h1 class="font-heading font-bold text-xl tracking-tight text-slate-900">RegexTester</h1>
            </div>
        </div>
    </header>

    <!-- Main Content -->
    <main class="flex-grow p-4 z-10 relative">
        <div class="max-w-5xl mx-auto">
            
            <div class="text-center mb-8 mt-4">
                <h2 class="text-3xl md:text-4xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-red-600 mb-3">Evaluasi Regex Secara Real-Time</h2>
                <p class="text-slate-600 text-sm md:text-base max-w-2xl mx-auto">Uji dan visualisasikan ekspresi reguler (Regular Expressions) Anda secara instan. Hasil pencocokan teks disorot dengan warna secara presisi.</p>
            </div>

            <!-- Regex Input Area -->
            <div class="glass-panel rounded-2xl p-6 shadow-2xl border border-black/10 mb-6">
                <label class="block text-sm font-semibold text-slate-700 mb-2">Regular Expression</label>
                
                <div class="flex flex-col md:flex-row gap-4">
                    <div class="flex-grow relative flex items-center bg-white border border-black/10 focus-within:border-amber-500/50 rounded-xl overflow-hidden transition-colors shadow-inner">
                        <span class="px-4 text-slate-500 font-mono text-lg select-none">/</span>
                        <input type="text" id="regex-input" value="[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}" placeholder="Masukkan pola regex di sini..." class="w-full bg-transparent py-3 text-amber-400 font-mono text-lg outline-none tracking-wide">
                        <span class="px-4 text-slate-500 font-mono text-lg select-none border-r border-black/10">/</span>
                        
                        <!-- Flags -->
                        <div class="flex items-center px-2 bg-slate-100/50 h-full">
                            <input type="text" id="regex-flags" value="gi" placeholder="gi" class="w-12 bg-transparent py-3 text-slate-700 font-mono text-lg outline-none text-center uppercase" maxlength="4">
                        </div>
                    </div>
                </div>
                
                <!-- Error Message -->
                <div id="regex-error" class="text-red-400 text-xs mt-2 font-mono hidden flex items-center gap-2">
                    <i class="fa-solid fa-triangle-exclamation"></i> <span>Invalid regular expression</span>
                </div>
            </div>

            <!-- Test String & Results Area -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <!-- Test String Input -->
                <div class="glass-panel rounded-2xl p-6 shadow-2xl border border-black/10 flex flex-col h-full">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-sm font-bold text-slate-700 uppercase tracking-wider">Teks Pengujian</h3>
                    </div>
                    <textarea id="test-string" class="w-full h-full min-h-[250px] bg-white/80 border border-black/10 focus:border-sky-500/50 rounded-xl p-4 font-mono text-sm text-slate-700 outline-none resize-none custom-scrollbar leading-relaxed" placeholder="Ketik teks uji Anda di sini..."></textarea>
                </div>

                <!-- Match Results Visualizer -->
                <div class="glass-panel rounded-2xl p-6 shadow-2xl border border-black/10 flex flex-col h-full relative">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-sm font-bold text-slate-700 uppercase tracking-wider">Hasil Pencocokan</h3>
                        <span id="match-count" class="text-xs font-bold bg-amber-500/20 text-amber-400 px-3 py-1 rounded-full border border-amber-500/30">0 Matches</span>
                    </div>
                    
                    <div class="flex-grow bg-white/80 border border-black/10 rounded-xl p-4 overflow-auto custom-scrollbar relative">
                        <div id="result-display" class="font-mono text-sm text-slate-500 leading-relaxed whitespace-pre-wrap break-words">
                            Ketik teks uji untuk melihat hasil pencocokan.
                        </div>
                    </div>
                </div>

            </div>

            <!-- Cheat Sheet Quick Reference -->
            <div class="mt-8">
                <h4 class="text-slate-600 text-sm font-semibold mb-3 flex items-center gap-2"><i class="fa-solid fa-book-open text-slate-500"></i> Referensi Cepat (Cheat Sheet)</h4>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono text-slate-600">
                    <div class="bg-black/5 border border-black/5 p-3 rounded-lg flex justify-between">
                        <span class="text-amber-400">.</span> <span>Setiap Karakter</span>
                    </div>
                    <div class="bg-black/5 border border-black/5 p-3 rounded-lg flex justify-between">
                        <span class="text-amber-400">\w</span> <span>Kata (Word)</span>
                    </div>
                    <div class="bg-black/5 border border-black/5 p-3 rounded-lg flex justify-between">
                        <span class="text-amber-400">\d</span> <span>Digit Angka</span>
                    </div>
                    <div class="bg-black/5 border border-black/5 p-3 rounded-lg flex justify-between">
                        <span class="text-amber-400">\s</span> <span>Spasi Kosong</span>
                    </div>
                    <div class="bg-black/5 border border-black/5 p-3 rounded-lg flex justify-between">
                        <span class="text-amber-400">[abc]</span> <span>Salah satu a,b,c</span>
                    </div>
                    <div class="bg-black/5 border border-black/5 p-3 rounded-lg flex justify-between">
                        <span class="text-amber-400">[^abc]</span> <span>Selain a,b,c</span>
                    </div>
                    <div class="bg-black/5 border border-black/5 p-3 rounded-lg flex justify-between">
                        <span class="text-amber-400">^</span> <span>Awal Kalimat</span>
                    </div>
                    <div class="bg-black/5 border border-black/5 p-3 rounded-lg flex justify-between">
                        <span class="text-amber-400">$</span> <span>Akhir Kalimat</span>
                    </div>
                </div>
            </div>

        </div>
    </main>

    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>


