<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Device Mockup Creator Pro</title>
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Google Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@500;600;700;800&display=swap" rel="stylesheet">
    <!-- FontAwesome Icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <!-- html2canvas CDN for capturing the DOM -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>

    <link rel="stylesheet" href="style.css?v=<?= time(); ?>">
</head>
<body class="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans relative overflow-x-hidden">
    
    <!-- Background Effects -->
    <div class="fixed inset-0 pointer-events-none z-0">
        <div class="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-rose-600/20 rounded-full blur-[120px]"></div>
        <div class="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-500/20 rounded-full blur-[120px]"></div>
    </div>

    <!-- Header -->
    <header class="py-6 px-4 z-10 relative border-b border-black/5 bg-slate-50/50 backdrop-blur-md">
        <div class="max-w-6xl mx-auto flex items-center justify-between">
            <a href="../../dashboard" class="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors group">
                <div class="w-8 h-8 rounded-full bg-black/5 border border-black/10 flex items-center justify-center group-hover:bg-rose-500/20 group-hover:border-rose-500/50 transition-all">
                    <i class="fa-solid fa-arrow-left text-sm group-hover:-translate-x-1 transition-transform"></i>
                </div>
                <span class="font-medium text-sm hidden md:inline">Kembali ke Dashboard</span>
            </a>
            <div class="flex items-center gap-3">
                <i class="fa-solid fa-laptop-code text-rose-500 text-xl"></i>
                <h1 class="font-heading font-bold text-xl tracking-tight text-slate-900">MockupStudio</h1>
            </div>
        </div>
    </header>

    <!-- Main Content -->
    <main class="flex-grow p-4 z-10 relative">
        <div class="max-w-6xl mx-auto">
            
            <div class="text-center mb-10 mt-4">
                <h2 class="text-3xl md:text-4xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-purple-600 mb-3">Sematkan Desain ke Perangkat</h2>
                <p class="text-slate-600 text-sm md:text-base max-w-2xl mx-auto">Buat presentasi portofolio yang memukau. Unggah tangkapan layar (screenshot) Anda dan bingkai ke dalam mockup Laptop atau Smartphone.</p>
            </div>

            <div class="flex flex-col lg:flex-row gap-8">
                
                <!-- Tools Panel -->
                <div class="lg:w-1/3 glass-panel rounded-3xl p-6 md:p-8 shadow-2xl border border-black/10 flex flex-col h-fit">
                    <h3 class="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2 border-b border-black/5 pb-4"><i class="fa-solid fa-layer-group text-rose-400"></i> Pengaturan Mockup</h3>
                    
                    <div class="space-y-6">
                        
                        <!-- Upload Image -->
                        <div>
                            <label class="block text-sm font-semibold text-slate-700 mb-2">Unggah Screenshot</label>
                            <label class="w-full flex items-center justify-center gap-2 bg-white/80 hover:bg-slate-100 border border-black/10 hover:border-rose-500/50 border-dashed rounded-xl px-4 py-4 text-sm text-slate-900 cursor-pointer transition-colors group">
                                <i class="fa-solid fa-cloud-arrow-up text-slate-600 group-hover:text-rose-400 transition-colors"></i>
                                <span class="text-slate-600 group-hover:text-slate-200 transition-colors">Pilih file gambar...</span>
                                <input type="file" id="image-upload" accept="image/*" class="hidden">
                            </label>
                        </div>

                        <!-- Device Select -->
                        <div>
                            <label class="block text-sm font-semibold text-slate-700 mb-2">Pilih Perangkat</label>
                            <div class="grid grid-cols-2 gap-3">
                                <button class="device-btn active bg-white border border-rose-500 text-rose-400 font-semibold py-3 rounded-xl transition-all" data-device="laptop">
                                    <i class="fa-solid fa-laptop mb-1 text-xl block"></i> Laptop
                                </button>
                                <button class="device-btn bg-white border border-black/10 text-slate-600 hover:border-white/30 font-semibold py-3 rounded-xl transition-all" data-device="phone">
                                    <i class="fa-solid fa-mobile-screen mb-1 text-xl block"></i> Smartphone
                                </button>
                            </div>
                        </div>

                        <!-- Canvas Background -->
                        <div>
                            <label class="block text-sm font-semibold text-slate-700 mb-2">Latar Belakang Canvas</label>
                            <div class="flex items-center gap-3">
                                <input type="color" id="bg-color" value="#0f172a" class="h-10 w-10 rounded cursor-pointer border border-black/10 bg-transparent p-0">
                                <button id="btn-transparent" class="bg-slate-100 hover:bg-slate-700 text-xs font-semibold px-3 py-2 rounded-lg border border-black/10 transition-colors">Transparan</button>
                            </div>
                        </div>

                    </div>

                    <div class="mt-8 pt-6 border-t border-black/10">
                        <button id="btn-download" class="w-full bg-gradient-to-r from-rose-500 to-purple-600 hover:from-rose-400 hover:to-purple-500 text-white font-bold py-4 px-6 rounded-2xl shadow-[0_0_15px_rgba(225,29,72,0.3)] hover:shadow-[0_0_25px_rgba(225,29,72,0.5)] transform hover:-translate-y-1 transition-all flex items-center justify-center gap-2 group">
                            <i class="fa-solid fa-camera group-hover:scale-110 transition-transform"></i> Ekspor Mockup (PNG)
                        </button>
                    </div>

                </div>

                <!-- Preview Area -->
                <div class="lg:w-2/3 glass-panel rounded-3xl p-6 shadow-2xl border border-black/10 flex flex-col items-center justify-center min-h-[500px] overflow-hidden">
                    
                    <!-- The Canvas Element that will be exported -->
                    <div id="export-canvas" class="relative w-full max-w-[800px] aspect-video flex items-center justify-center rounded-xl transition-colors duration-300" style="background-color: #0f172a;">
                        
                        <!-- Initial placeholder -->
                        <div id="canvas-placeholder" class="absolute inset-0 flex flex-col items-center justify-center text-slate-500 z-10 pointer-events-none">
                            <i class="fa-solid fa-wand-magic-sparkles text-4xl mb-3 opacity-30"></i>
                            <p class="text-sm">Silakan unggah screenshot terlebih dahulu</p>
                        </div>
                        
                        <!-- Laptop Mockup -->
                        <div id="mockup-laptop" class="mockup-frame hidden">
                            <div class="laptop-screen">
                                <img src="" class="mockup-img" alt="">
                            </div>
                            <div class="laptop-base"></div>
                            <div class="laptop-trackpad"></div>
                        </div>

                        <!-- Phone Mockup -->
                        <div id="mockup-phone" class="mockup-frame hidden scale-75">
                            <div class="phone-screen">
                                <img src="" class="mockup-img" alt="">
                            </div>
                            <div class="phone-notch"></div>
                        </div>

                    </div>
                </div>

            </div>

        </div>
    </main>

    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>


