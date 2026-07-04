<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Meme Generator Pro</title>
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Google Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@500;600;700;800&family=Impact&display=swap" rel="stylesheet">
    <!-- FontAwesome Icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <link rel="stylesheet" href="style.css?v=<?= time(); ?>">
</head>
<body class="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans relative overflow-x-hidden">
    
    <!-- Background Effects -->
    <div class="fixed inset-0 pointer-events-none z-0">
        <div class="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-pink-600/20 rounded-full blur-[120px]"></div>
        <div class="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-500/20 rounded-full blur-[120px]"></div>
    </div>

    <!-- Header -->
    <header class="py-6 px-4 z-10 relative border-b border-black/5 bg-slate-50/50 backdrop-blur-md">
        <div class="max-w-6xl mx-auto flex items-center justify-between">
            <a href="../../dashboard" class="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors group">
                <div class="w-8 h-8 rounded-full bg-black/5 border border-black/10 flex items-center justify-center group-hover:bg-pink-500/20 group-hover:border-pink-500/50 transition-all">
                    <i class="fa-solid fa-arrow-left text-sm group-hover:-translate-x-1 transition-transform"></i>
                </div>
                <span class="font-medium text-sm hidden md:inline">Kembali ke Dashboard</span>
            </a>
            <div class="flex items-center gap-3">
                <i class="fa-solid fa-face-laugh-squint text-pink-500 text-xl"></i>
                <h1 class="font-heading font-bold text-xl tracking-tight text-slate-900">MemeForge</h1>
            </div>
        </div>
    </header>

    <!-- Main Content -->
    <main class="flex-grow p-4 z-10 relative">
        <div class="max-w-6xl mx-auto">
            
            <div class="text-center mb-8 mt-4">
                <h2 class="text-3xl md:text-4xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-600 mb-3">Generator Meme Instan</h2>
                <p class="text-slate-600 text-sm md:text-base max-w-2xl mx-auto">Unggah gambar, tambahkan teks tebal klasik, dan bagikan meme karya Anda ke seluruh dunia.</p>
            </div>

            <div class="flex flex-col lg:flex-row gap-8">
                
                <!-- Tools Panel -->
                <div class="lg:w-1/3 glass-panel rounded-3xl p-6 md:p-8 shadow-2xl border border-black/10 flex flex-col h-fit">
                    <h3 class="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2"><i class="fa-solid fa-image text-pink-400"></i> Kontrol Meme</h3>
                    
                    <div class="space-y-5">
                        
                        <!-- Upload Image -->
                        <div>
                            <label class="block text-sm font-semibold text-slate-700 mb-2">Pilih Gambar Dasar</label>
                            <label class="w-full flex items-center justify-center gap-2 bg-white/80 hover:bg-slate-100 border border-black/10 hover:border-pink-500/50 border-dashed rounded-xl px-4 py-4 text-sm text-slate-900 cursor-pointer transition-colors group">
                                <i class="fa-solid fa-upload text-slate-600 group-hover:text-pink-400 transition-colors"></i>
                                <span class="text-slate-600 group-hover:text-slate-200 transition-colors">Pilih file gambar...</span>
                                <input type="file" id="image-upload" accept="image/*" class="hidden">
                            </label>
                        </div>

                        <!-- Top Text -->
                        <div>
                            <label class="block text-sm font-semibold text-slate-700 mb-2">Teks Atas</label>
                            <input type="text" id="text-top" value="SAAT KAMU NGODING" placeholder="Teks bagian atas..." class="w-full bg-white/80 border border-black/10 focus:border-pink-500/50 rounded-xl px-4 py-3 text-sm text-slate-900 outline-none">
                        </div>

                        <!-- Bottom Text -->
                        <div>
                            <label class="block text-sm font-semibold text-slate-700 mb-2">Teks Bawah</label>
                            <input type="text" id="text-bottom" value="TAPI LUPA SAVE" placeholder="Teks bagian bawah..." class="w-full bg-white/80 border border-black/10 focus:border-pink-500/50 rounded-xl px-4 py-3 text-sm text-slate-900 outline-none">
                        </div>

                        <!-- Controls Size -->
                        <div>
                            <div class="flex justify-between items-center mb-2">
                                <label class="text-sm font-semibold text-slate-700">Ukuran Teks</label>
                                <span id="size-val" class="text-xs text-slate-600 font-mono">10%</span>
                            </div>
                            <input type="range" id="text-size" min="5" max="25" value="10" class="w-full custom-slider">
                        </div>

                    </div>

                    <div class="mt-8">
                        <button id="btn-download" class="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white font-bold py-4 px-6 rounded-2xl shadow-[0_0_15px_rgba(236,72,153,0.3)] hover:shadow-[0_0_25px_rgba(236,72,153,0.5)] transform hover:-translate-y-1 transition-all flex items-center justify-center gap-2 group">
                            <i class="fa-solid fa-download group-hover:animate-bounce"></i> Simpan Meme (PNG)
                        </button>
                    </div>

                </div>

                <!-- Canvas Preview -->
                <div class="lg:w-2/3 glass-panel rounded-3xl p-6 shadow-2xl border border-black/10 flex flex-col items-center justify-center min-h-[400px]">
                    <div class="w-full max-w-[600px] bg-slate-50 rounded-xl overflow-hidden shadow-2xl flex items-center justify-center checker-bg relative" id="canvas-container">
                        <!-- Initial placeholder -->
                        <div id="canvas-placeholder" class="absolute inset-0 flex flex-col items-center justify-center text-slate-500 z-10 pointer-events-none">
                            <i class="fa-regular fa-image text-4xl mb-3 opacity-30"></i>
                            <p class="text-sm">Unggah gambar untuk memulai</p>
                        </div>
                        
                        <canvas id="meme-canvas" class="max-w-full max-h-[70vh] object-contain opacity-0 transition-opacity duration-300"></canvas>
                    </div>
                </div>

            </div>

        </div>
    </main>

    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>


