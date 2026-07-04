<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>JSON to CSV / Excel Converter</title>
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Google Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@500;600;700;800&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet">
    <!-- FontAwesome Icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <!-- SheetJS for Excel export -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>

    <link rel="stylesheet" href="style.css?v=<?= time(); ?>">
</head>
<body class="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans relative overflow-x-hidden">
    
    <!-- Background Effects -->
    <div class="fixed inset-0 pointer-events-none z-0">
        <div class="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-emerald-600/10 rounded-full blur-[120px]"></div>
        <div class="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-teal-500/10 rounded-full blur-[120px]"></div>
    </div>

    <!-- Header -->
    <header class="py-6 px-4 z-10 relative border-b border-black/5 bg-slate-50/50 backdrop-blur-md">
        <div class="max-w-6xl mx-auto flex items-center justify-between">
            <a href="../../dashboard" class="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors group">
                <div class="w-8 h-8 rounded-full bg-black/5 border border-black/10 flex items-center justify-center group-hover:bg-emerald-500/20 group-hover:border-emerald-500/50 transition-all">
                    <i class="fa-solid fa-arrow-left text-sm group-hover:-translate-x-1 transition-transform"></i>
                </div>
                <span class="font-medium text-sm hidden md:inline">Kembali ke Dashboard</span>
            </a>
            <div class="flex items-center gap-3">
                <i class="fa-solid fa-file-csv text-emerald-500 text-xl"></i>
                <h1 class="font-heading font-bold text-xl tracking-tight text-slate-900">DataConverter Pro</h1>
            </div>
        </div>
    </header>

    <!-- Main Content -->
    <main class="flex-grow p-4 z-10 relative">
        <div class="max-w-6xl mx-auto">
            
            <div class="text-center mb-8 mt-4">
                <h2 class="text-3xl md:text-4xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-600 mb-3">JSON ke Tabel Instan</h2>
                <p class="text-slate-600 text-sm md:text-base max-w-2xl mx-auto">Konversi array of objects (JSON) menjadi file CSV atau Excel (XLSX) yang rapi. Semuanya diproses 100% aman di dalam browser Anda.</p>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <!-- Left Column: Input -->
                <div class="glass-panel rounded-3xl p-6 shadow-2xl border border-black/10 flex flex-col h-full">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-bold text-slate-900 flex items-center gap-2"><i class="fa-brands fa-js text-yellow-400"></i> Input JSON</h3>
                        <button id="load-sample-btn" class="text-xs text-emerald-400 hover:text-white transition-colors underline decoration-emerald-400/30 underline-offset-4">Muat Contoh</button>
                    </div>
                    
                    <div class="relative flex-grow min-h-[300px]">
                        <textarea id="json-input" class="w-full h-full min-h-[300px] bg-white/80 border border-black/10 focus:border-emerald-500/50 rounded-xl p-4 font-mono text-sm text-slate-700 outline-none resize-none custom-scrollbar" placeholder='[\n  {\n    "nama": "Budi",\n    "umur": 28,\n    "kota": "Jakarta"\n  }\n]'></textarea>
                        
                        <!-- Error Toast -->
                        <div id="error-toast" class="absolute bottom-4 left-1/2 -translate-x-1/2 bg-red-500/90 text-white text-xs px-4 py-2 rounded-lg backdrop-blur-sm opacity-0 pointer-events-none transition-opacity flex items-center gap-2 shadow-lg">
                            <i class="fa-solid fa-triangle-exclamation"></i>
                            <span id="error-msg">Format JSON tidak valid!</span>
                        </div>
                    </div>

                    <div class="mt-4">
                        <button id="convert-btn" class="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold py-3 px-6 rounded-xl shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)] transform hover:-translate-y-1 transition-all flex items-center justify-center gap-2">
                            <i class="fa-solid fa-arrow-right-arrow-left"></i> Konversi Data
                        </button>
                    </div>
                </div>

                <!-- Right Column: Output Preview -->
                <div class="glass-panel rounded-3xl p-6 shadow-2xl border border-black/10 flex flex-col h-full relative overflow-hidden">
                    <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-bold text-slate-900 flex items-center gap-2"><i class="fa-solid fa-table text-sky-400"></i> Pratinjau Tabel</h3>
                        <span id="row-count" class="text-xs font-medium text-slate-500 bg-black/5 px-2 py-1 rounded-md">0 Baris</span>
                    </div>

                    <div id="table-container" class="flex-grow bg-white/80 border border-black/10 rounded-xl overflow-auto custom-scrollbar relative min-h-[300px]">
                        
                        <!-- Empty State -->
                        <div id="empty-state" class="absolute inset-0 flex flex-col items-center justify-center text-slate-500">
                            <i class="fa-solid fa-table-cells-large text-4xl mb-3 opacity-50"></i>
                            <p class="text-sm">Data belum dikonversi</p>
                        </div>

                        <table id="preview-table" class="w-full text-sm text-left text-slate-700 hidden">
                            <thead id="table-head" class="text-xs text-slate-900 uppercase bg-slate-100/80 sticky top-0 backdrop-blur-md z-10">
                            </thead>
                            <tbody id="table-body">
                            </tbody>
                        </table>
                    </div>

                    <!-- Export Actions -->
                    <div class="mt-4 grid grid-cols-2 gap-4">
                        <button id="export-csv-btn" disabled class="btn-disabled w-full bg-slate-100 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all border border-black/5">
                            <i class="fa-solid fa-file-csv"></i> Unduh CSV
                        </button>
                        <button id="export-excel-btn" disabled class="btn-disabled w-full bg-slate-100 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all border border-black/5">
                            <i class="fa-solid fa-file-excel"></i> Unduh Excel
                        </button>
                    </div>
                </div>
            </div>

        </div>
    </main>

    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>


