<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Barcode Generator Pro</title>
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Google Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@500;600;700;800&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet">
    <!-- FontAwesome Icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <!-- JsBarcode CDN -->
    <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>

    <link rel="stylesheet" href="style.css?v=<?= time(); ?>">
</head>
<body class="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans relative overflow-x-hidden">
    
    <!-- Background Effects -->
    <div class="fixed inset-0 pointer-events-none z-0">
        <div class="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-zinc-600/10 rounded-full blur-[120px]"></div>
        <div class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-slate-500/10 rounded-full blur-[120px]"></div>
    </div>

    <!-- Header -->
    <header class="py-6 px-4 z-10 relative border-b border-black/5 bg-slate-50/50 backdrop-blur-md">
        <div class="max-w-6xl mx-auto flex items-center justify-between">
            <a href="../../dashboard" class="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors group">
                <div class="w-8 h-8 rounded-full bg-black/5 border border-black/10 flex items-center justify-center group-hover:bg-zinc-500/20 group-hover:border-zinc-500/50 transition-all">
                    <i class="fa-solid fa-arrow-left text-sm group-hover:-translate-x-1 transition-transform"></i>
                </div>
                <span class="font-medium text-sm hidden md:inline">Kembali ke Dashboard</span>
            </a>
            <div class="flex items-center gap-3">
                <i class="fa-solid fa-barcode text-zinc-400 text-xl"></i>
                <h1 class="font-heading font-bold text-xl tracking-tight text-slate-900">BarcodeGen</h1>
            </div>
        </div>
    </header>

    <!-- Main Content -->
    <main class="flex-grow p-4 z-10 relative">
        <div class="max-w-6xl mx-auto">
            
            <div class="text-center mb-10 mt-4">
                <h2 class="text-3xl md:text-4xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-zinc-300 to-zinc-500 mb-3">Generator Barcode Komersial</h2>
                <p class="text-slate-600 text-sm md:text-base max-w-2xl mx-auto">Buat berbagai jenis format kode batang standar industri secara dinamis. Simpan dalam resolusi tinggi untuk keperluan cetak (PNG/SVG).</p>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                <!-- Left Column: Controls -->
                <div class="lg:col-span-5 glass-panel rounded-3xl p-6 md:p-8 shadow-2xl border border-black/10 flex flex-col h-fit">
                    <h3 class="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2 border-b border-black/5 pb-4"><i class="fa-solid fa-sliders text-zinc-400"></i> Konfigurasi</h3>
                    
                    <div class="space-y-5">
                        
                        <!-- Value Input -->
                        <div>
                            <label class="block text-sm font-semibold text-slate-700 mb-2">Nilai Teks / Angka <span class="text-red-500">*</span></label>
                            <input type="text" id="bc-value" value="1CLICK-2026" class="w-full bg-white/80 border border-black/10 focus:border-zinc-500/50 rounded-xl px-4 py-3 text-sm text-slate-900 outline-none tracking-wider font-mono">
                            <p id="bc-error" class="text-red-400 text-xs mt-2 hidden"><i class="fa-solid fa-triangle-exclamation"></i> <span>Format tidak sesuai</span></p>
                        </div>

                        <!-- Format Select -->
                        <div>
                            <label class="block text-sm font-semibold text-slate-700 mb-2">Format Standar</label>
                            <div class="relative">
                                <select id="bc-format" class="w-full bg-white/80 border border-black/10 focus:border-zinc-500/50 rounded-xl px-4 py-3 text-sm text-slate-900 outline-none appearance-none cursor-pointer">
                                    <option value="CODE128">CODE128 (Universal - Default)</option>
                                    <option value="EAN13">EAN-13 (Komersial Retail)</option>
                                    <option value="EAN8">EAN-8 (Produk Kecil)</option>
                                    <option value="UPC">UPC (Amerika Utara)</option>
                                    <option value="CODE39">CODE39 (Industri Lama)</option>
                                    <option value="ITF14">ITF-14 (Kardus/Grosir)</option>
                                </select>
                                <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-600">
                                    <i class="fa-solid fa-chevron-down text-xs"></i>
                                </div>
                            </div>
                        </div>

                        <!-- Colors -->
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <label class="block text-sm font-semibold text-slate-700 mb-2">Warna Garis</label>
                                <div class="flex items-center gap-3">
                                    <input type="color" id="bc-linecolor" value="#000000" class="h-10 w-10 rounded cursor-pointer border border-black/10 bg-transparent p-0">
                                    <span class="text-xs text-slate-600 font-mono" id="lbl-linecolor">#000000</span>
                                </div>
                            </div>
                            <div>
                                <label class="block text-sm font-semibold text-slate-700 mb-2">Warna Latar</label>
                                <div class="flex items-center gap-3">
                                    <input type="color" id="bc-bgcolor" value="#ffffff" class="h-10 w-10 rounded cursor-pointer border border-black/10 bg-transparent p-0">
                                    <span class="text-xs text-slate-600 font-mono" id="lbl-bgcolor">#ffffff</span>
                                </div>
                            </div>
                        </div>

                        <div class="flex items-center justify-between pt-2">
                            <label class="text-sm font-semibold text-slate-700">Tampilkan Teks di Bawah</label>
                            <label class="switch">
                                <input type="checkbox" id="bc-displayval" checked>
                                <span class="slider round"></span>
                            </label>
                        </div>

                    </div>
                </div>

                <!-- Right Column: Canvas & Download -->
                <div class="lg:col-span-7 flex flex-col gap-6">
                    
                    <!-- Preview Card -->
                    <div class="glass-panel rounded-3xl p-8 shadow-2xl border border-black/10 flex-grow flex flex-col items-center justify-center relative overflow-hidden min-h-[350px]">
                        
                        <!-- Decorative grid -->
                        <div class="absolute inset-0 opacity-[0.05] pointer-events-none" style="background-image: linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px); background-size: 40px 40px;"></div>

                        <div class="text-center w-full z-10 flex flex-col items-center">
                            
                            <!-- The SVG Canvas for Barcode -->
                            <div class="bg-white p-6 rounded-2xl shadow-xl transition-all hover:scale-[1.02] inline-block" id="svg-container">
                                <svg id="barcode-svg" class="max-w-full h-auto"></svg>
                            </div>

                        </div>
                    </div>

                    <!-- Action Buttons -->
                    <div class="grid grid-cols-2 gap-4">
                        <button id="btn-download-png" class="bg-gradient-to-r from-slate-700 to-slate-800 hover:from-slate-600 hover:to-slate-700 text-white font-bold py-4 px-6 rounded-2xl shadow-lg border border-black/10 transition-all hover:-translate-y-1 flex items-center justify-center gap-3 group">
                            <i class="fa-solid fa-image group-hover:scale-110 transition-transform"></i> Unduh PNG
                        </button>
                        <button id="btn-download-svg" class="bg-gradient-to-r from-zinc-500 to-zinc-600 hover:from-zinc-400 hover:to-zinc-500 text-white font-bold py-4 px-6 rounded-2xl shadow-[0_0_15px_rgba(113,113,122,0.3)] hover:shadow-[0_0_25px_rgba(113,113,122,0.5)] border border-black/10 transition-all hover:-translate-y-1 flex items-center justify-center gap-3 group">
                            <i class="fa-solid fa-vector-square group-hover:scale-110 transition-transform"></i> Unduh SVG (Vektor)
                        </button>
                    </div>

                </div>
            </div>

        </div>
    </main>

    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>


