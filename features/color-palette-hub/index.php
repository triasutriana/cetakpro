<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Color Palette Hub</title>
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
    <div class="fixed inset-0 pointer-events-none z-0" id="bg-glow">
        <div class="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-fuchsia-600/10 rounded-full blur-[120px] transition-colors duration-1000" id="glow-1"></div>
        <div class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyan-500/10 rounded-full blur-[120px] transition-colors duration-1000" id="glow-2"></div>
    </div>

    <!-- Header -->
    <header class="py-6 px-4 z-10 relative border-b border-black/5 bg-slate-50/50 backdrop-blur-md">
        <div class="max-w-6xl mx-auto flex items-center justify-between">
            <a href="../../dashboard" class="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors group">
                <div class="w-8 h-8 rounded-full bg-black/5 border border-black/10 flex items-center justify-center group-hover:bg-fuchsia-500/20 group-hover:border-fuchsia-500/50 transition-all">
                    <i class="fa-solid fa-arrow-left text-sm group-hover:-translate-x-1 transition-transform"></i>
                </div>
                <span class="font-medium text-sm hidden md:inline">Kembali ke Dashboard</span>
            </a>
            <div class="flex items-center gap-3">
                <i class="fa-solid fa-palette text-fuchsia-500 text-xl" id="logo-icon"></i>
                <h1 class="font-heading font-bold text-xl tracking-tight text-slate-900">ColorGenius</h1>
            </div>
        </div>
    </header>

    <!-- Main Content -->
    <main class="flex-grow p-4 z-10 relative">
        <div class="max-w-6xl mx-auto">
            
            <div class="text-center mb-10 mt-4">
                <h2 class="text-3xl md:text-4xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 to-rose-600 mb-3">Generator Palet Warna Harmonis</h2>
                <p class="text-slate-600 text-sm md:text-base max-w-2xl mx-auto">Pilih warna dasar, dan temukan kombinasi warna komplementer, analog, triadik, dan monokromatik yang sempurna secara otomatis. Klik warna untuk menyalin kode HEX.</p>
            </div>

            <!-- Base Color Selector -->
            <div class="glass-panel rounded-3xl p-6 shadow-2xl border border-black/10 max-w-xl mx-auto mb-10 flex items-center gap-6 justify-center">
                <div class="text-right">
                    <h3 class="text-lg font-bold text-slate-900">Warna Dasar</h3>
                    <p class="text-xs text-slate-600">Pilih atau ketik HEX</p>
                </div>
                
                <div class="relative w-24 h-24 rounded-full overflow-hidden shadow-inner border-4 border-white/20 hover:border-white/40 transition-colors">
                    <input type="color" id="base-color" value="#0ea5e9" class="absolute inset-[-10px] w-[120%] h-[120%] cursor-pointer p-0 border-0">
                </div>
                
                <div class="flex items-center bg-white border border-black/10 rounded-xl overflow-hidden">
                    <span class="px-3 text-slate-500 font-mono">#</span>
                    <input type="text" id="hex-input" value="0ea5e9" class="bg-transparent py-3 pr-3 text-slate-900 font-mono outline-none w-24 uppercase" maxlength="6">
                </div>
            </div>

            <!-- Toast Notification -->
            <div id="toast" class="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white text-black font-bold px-6 py-3 rounded-full shadow-2xl transform translate-y-24 opacity-0 transition-all duration-300 z-50 flex items-center gap-2">
                <i class="fa-solid fa-check-circle text-green-500"></i> Warna <span id="toast-color" class="font-mono bg-black/10 px-1 rounded">#000</span> disalin!
            </div>

            <!-- Palettes Display -->
            <div class="space-y-10" id="palettes-container">
                
                <!-- Complementary -->
                <div class="glass-panel rounded-3xl p-6 shadow-2xl border border-black/10">
                    <div class="flex justify-between items-end mb-4">
                        <div>
                            <h3 class="text-xl font-heading font-bold text-slate-900">Komplementer (Complementary)</h3>
                            <p class="text-xs text-slate-600 mt-1">Warna yang berlawanan pada roda warna. Kontras tinggi, mencolok.</p>
                        </div>
                    </div>
                    <div class="grid grid-cols-2 md:grid-cols-4 h-32 rounded-xl overflow-hidden shadow-inner" id="pal-comp">
                        <!-- Swatches generated by JS -->
                    </div>
                </div>

                <!-- Analogous -->
                <div class="glass-panel rounded-3xl p-6 shadow-2xl border border-black/10">
                    <div class="flex justify-between items-end mb-4">
                        <div>
                            <h3 class="text-xl font-heading font-bold text-slate-900">Analog (Analogous)</h3>
                            <p class="text-xs text-slate-600 mt-1">Warna yang bersebelahan pada roda warna. Harmonis dan nyaman di mata.</p>
                        </div>
                    </div>
                    <div class="grid grid-cols-3 md:grid-cols-5 h-32 rounded-xl overflow-hidden shadow-inner" id="pal-analog">
                    </div>
                </div>

                <!-- Triadic -->
                <div class="glass-panel rounded-3xl p-6 shadow-2xl border border-black/10">
                    <div class="flex justify-between items-end mb-4">
                        <div>
                            <h3 class="text-xl font-heading font-bold text-slate-900">Triadik (Triadic)</h3>
                            <p class="text-xs text-slate-600 mt-1">Tiga warna yang berjarak sama (membentuk segitiga) pada roda warna. Beragam tapi seimbang.</p>
                        </div>
                    </div>
                    <div class="grid grid-cols-3 md:grid-cols-3 h-32 rounded-xl overflow-hidden shadow-inner" id="pal-triad">
                    </div>
                </div>

                <!-- Monochromatic -->
                <div class="glass-panel rounded-3xl p-6 shadow-2xl border border-black/10">
                    <div class="flex justify-between items-end mb-4">
                        <div>
                            <h3 class="text-xl font-heading font-bold text-slate-900">Monokromatik (Monochromatic)</h3>
                            <p class="text-xs text-slate-600 mt-1">Variasi *lightness* dan *saturation* dari satu warna dasar. Bersih dan elegan.</p>
                        </div>
                    </div>
                    <div class="grid grid-cols-3 md:grid-cols-5 h-32 rounded-xl overflow-hidden shadow-inner" id="pal-mono">
                    </div>
                </div>

            </div>

        </div>
    </main>

    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>


