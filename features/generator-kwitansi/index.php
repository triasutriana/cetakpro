<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Generator Kwitansi Digital</title>
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Google Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@500;600;700;800&family=Playfair+Display:ital,wght@0,600;1,600&display=swap" rel="stylesheet">
    <!-- FontAwesome Icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <!-- html2canvas & jsPDF CDN -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
    
    <link rel="stylesheet" href="style.css?v=<?= time(); ?>">
</head>
<body class="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans relative overflow-x-hidden">
    
    <!-- Background Effects (Hidden on Print) -->
    <div class="fixed inset-0 pointer-events-none z-0 print-hidden">
        <div class="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-orange-600/20 rounded-full blur-[120px]"></div>
        <div class="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-amber-500/20 rounded-full blur-[120px]"></div>
    </div>

    <!-- Header (Hidden on Print) -->
    <header class="py-6 px-4 z-10 relative border-b border-black/5 bg-slate-50/50 backdrop-blur-md print-hidden">
        <div class="max-w-6xl mx-auto flex items-center justify-between">
            <a href="../../dashboard" class="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors group">
                <div class="w-8 h-8 rounded-full bg-black/5 border border-black/10 flex items-center justify-center group-hover:bg-orange-500/20 group-hover:border-orange-500/50 transition-all">
                    <i class="fa-solid fa-arrow-left text-sm group-hover:-translate-x-1 transition-transform"></i>
                </div>
                <span class="font-medium text-sm hidden md:inline">Kembali ke Dashboard</span>
            </a>
            <div class="flex items-center gap-3">
                <i class="fa-solid fa-receipt text-orange-500 text-xl"></i>
                <h1 class="font-heading font-bold text-xl tracking-tight text-slate-900">KwitansiPro</h1>
            </div>
        </div>
    </header>

    <!-- Main Content -->
    <main class="flex-grow p-4 z-10 relative">
        <div class="max-w-6xl mx-auto">
            
            <div class="text-center mb-8 mt-4 print-hidden">
                <h2 class="text-3xl md:text-4xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-600 mb-3">Generator Bukti Pembayaran</h2>
                <p class="text-slate-600 text-sm md:text-base max-w-2xl mx-auto">Buat dan cetak kwitansi digital yang profesional secara instan. Nominal terbilang akan terisi otomatis.</p>
            </div>

            <div class="flex flex-col lg:flex-row gap-8">
                <!-- Left Column: Form Input (Hidden on Print) -->
                <div class="lg:w-1/3 glass-panel rounded-3xl p-6 shadow-2xl border border-black/10 print-hidden h-fit">
                    <h3 class="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2"><i class="fa-solid fa-pen-to-square text-orange-400"></i> Detail Kwitansi</h3>
                    
                    <div class="space-y-4">
                        <div>
                            <label class="block text-xs font-semibold text-slate-600 mb-1">No. Kwitansi</label>
                            <input type="text" id="inp-no" value="KWT-2026-001" class="w-full bg-white/80 border border-black/10 focus:border-orange-500/50 rounded-xl px-4 py-2 text-sm text-slate-900 outline-none">
                        </div>
                        <div>
                            <label class="block text-xs font-semibold text-slate-600 mb-1">Telah Terima Dari</label>
                            <input type="text" id="inp-dari" value="Bapak/Ibu Budi Santoso" class="w-full bg-white/80 border border-black/10 focus:border-orange-500/50 rounded-xl px-4 py-2 text-sm text-slate-900 outline-none">
                        </div>
                        <div>
                            <label class="block text-xs font-semibold text-slate-600 mb-1">Uang Sejumlah (Rp)</label>
                            <div class="relative">
                                <span class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm">Rp</span>
                                <input type="number" id="inp-nominal" value="1500000" class="w-full bg-white/80 border border-black/10 focus:border-orange-500/50 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-900 outline-none">
                            </div>
                        </div>
                        <div>
                            <label class="block text-xs font-semibold text-slate-600 mb-1">Untuk Pembayaran</label>
                            <textarea id="inp-untuk" rows="3" class="w-full bg-white/80 border border-black/10 focus:border-orange-500/50 rounded-xl px-4 py-2 text-sm text-slate-900 outline-none resize-none">Pembelian satu unit laptop bekas merek Lenovo Thinkpad X270 kondisi normal beserta charger original.</textarea>
                        </div>
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <label class="block text-xs font-semibold text-slate-600 mb-1">Tempat</label>
                                <input type="text" id="inp-tempat" value="Jakarta" class="w-full bg-white/80 border border-black/10 focus:border-orange-500/50 rounded-xl px-4 py-2 text-sm text-slate-900 outline-none">
                            </div>
                            <div>
                                <label class="block text-xs font-semibold text-slate-600 mb-1">Tanggal</label>
                                <input type="date" id="inp-tanggal" class="w-full bg-white/80 border border-black/10 focus:border-orange-500/50 rounded-xl px-4 py-2 text-sm text-slate-900 outline-none text-slate-700">
                            </div>
                        </div>
                        <div>
                            <label class="block text-xs font-semibold text-slate-600 mb-1">Nama Penerima / TTD</label>
                            <input type="text" id="inp-penerima" value="Andi Setiawan" class="w-full bg-white/80 border border-black/10 focus:border-orange-500/50 rounded-xl px-4 py-2 text-sm text-slate-900 outline-none">
                        </div>
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-8">
                        <button onclick="window.print()" class="w-full bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-400 hover:to-amber-500 text-white font-bold py-3 px-3 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm">
                            <i class="fa-solid fa-print"></i> Cetak
                        </button>
                        <button id="btn-download-jpg" class="w-full bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-400 hover:to-amber-500 text-white font-bold py-3 px-3 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm">
                            <i class="fa-solid fa-image"></i> Unduh JPG
                        </button>
                        <button id="btn-download-pdf" class="w-full bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-400 hover:to-amber-500 text-white font-bold py-3 px-3 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm">
                            <i class="fa-solid fa-file-pdf"></i> Unduh PDF
                        </button>
                    </div>
                </div>

                <!-- Right Column: Live Preview / Print Area -->
                <div class="lg:w-2/3 flex justify-center print-area-wrapper">
                    <!-- Kwitansi Paper -->
                    <div id="kwitansi-paper" class="bg-white text-black w-full max-w-[800px] shadow-2xl relative overflow-hidden print-paper kwitansi-bg">
                        
                        <!-- Watermark/Background Pattern -->
                        <div class="absolute inset-0 opacity-[0.03] pointer-events-none" style="background-image: radial-gradient(#000 1px, transparent 1px); background-size: 20px 20px;"></div>

                        <div class="p-8 md:p-10 relative z-10">
                            <!-- Header -->
                            <div class="flex justify-between items-start border-b-2 border-black/80 pb-4 mb-6">
                                <div>
                                    <h1 class="text-3xl md:text-4xl font-bold tracking-widest uppercase" style="font-family: 'Playfair Display', serif;">KWITANSI</h1>
                                    <p class="text-sm mt-1 font-medium text-gray-600">BUKTI PEMBAYARAN SAH</p>
                                </div>
                                <div class="text-right">
                                    <div class="text-sm font-bold text-gray-500">No.</div>
                                    <div id="out-no" class="text-lg font-bold font-mono text-red-600">KWT-2026-001</div>
                                </div>
                            </div>

                            <!-- Body -->
                            <div class="space-y-6 text-sm md:text-base">
                                
                                <!-- Telah terima dari -->
                                <div class="flex flex-col sm:flex-row sm:items-end gap-2 sm:gap-4">
                                    <div class="w-40 font-semibold text-gray-700 italic">Telah terima dari :</div>
                                    <div id="out-dari" class="flex-grow border-b border-dashed border-gray-400 pb-1 font-bold text-lg">
                                        Bapak/Ibu Budi Santoso
                                    </div>
                                </div>

                                <!-- Terbilang -->
                                <div class="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4">
                                    <div class="w-40 font-semibold text-gray-700 italic mt-1">Uang sejumlah :</div>
                                    <div class="flex-grow bg-gray-100/80 p-3 rounded-lg border border-gray-200">
                                        <p id="out-terbilang" class="font-bold italic text-gray-800 leading-relaxed capitalize min-h-[48px]">
                                            Satu Juta Lima Ratus Ribu Rupiah
                                        </p>
                                    </div>
                                </div>

                                <!-- Untuk Pembayaran -->
                                <div class="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4">
                                    <div class="w-40 font-semibold text-gray-700 italic mt-1">Untuk pembayaran :</div>
                                    <div id="out-untuk" class="flex-grow border-b border-dashed border-gray-400 pb-1 min-h-[60px] leading-loose">
                                        Pembelian satu unit laptop bekas merek Lenovo Thinkpad X270 kondisi normal beserta charger original.
                                    </div>
                                </div>

                            </div>

                            <!-- Footer -->
                            <div class="mt-12 flex flex-col sm:flex-row justify-between items-end">
                                
                                <!-- Nominal Kotak -->
                                <div class="bg-black/5 border-2 border-black/80 px-6 py-3 rounded-xl shadow-inner mt-8 sm:mt-0">
                                    <span class="text-gray-600 font-bold mr-2 text-lg">Rp</span>
                                    <span id="out-nominal" class="text-2xl font-bold font-mono tracking-wider">1.500.000,-</span>
                                </div>

                                <!-- TTD -->
                                <div class="text-center flex flex-col items-center mt-8 sm:mt-0">
                                    <div class="mb-1 text-sm font-medium">
                                        <span id="out-tempat">Jakarta</span>, <span id="out-tanggal">07 Juni 2026</span>
                                    </div>
                                    <div class="h-24 w-40 relative">
                                        <!-- Placeholder for signature space -->
                                        <div class="absolute inset-0 flex items-center justify-center opacity-10">
                                            <i class="fa-solid fa-signature text-4xl"></i>
                                        </div>
                                    </div>
                                    <div class="w-48 border-b border-black"></div>
                                    <div id="out-penerima" class="mt-1 font-bold">Andi Setiawan</div>
                                    <div class="text-xs text-gray-500 mt-0.5">Penerima</div>
                                </div>

                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </div>
    </main>

    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>


