<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>E-Signature Generator</title>
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Google Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@500;600;700;800&display=swap" rel="stylesheet">
    <!-- FontAwesome Icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <link rel="stylesheet" href="style.css?v=<?= time(); ?>">
</head>
<body class="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans relative overflow-x-hidden">
    
    <!-- Background Effects -->
    <div class="fixed inset-0 pointer-events-none z-0">
        <div class="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[120px]"></div>
        <div class="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 rounded-full blur-[120px]"></div>
    </div>

    <!-- Header -->
    <header class="py-6 px-4 z-10 relative border-b border-black/5 bg-slate-50/50 backdrop-blur-md">
        <div class="max-w-6xl mx-auto flex items-center justify-between">
            <a href="../../dashboard" class="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors group">
                <div class="w-8 h-8 rounded-full bg-black/5 border border-black/10 flex items-center justify-center group-hover:bg-blue-500/20 group-hover:border-blue-500/50 transition-all">
                    <i class="fa-solid fa-arrow-left text-sm group-hover:-translate-x-1 transition-transform"></i>
                </div>
                <span class="font-medium text-sm hidden md:inline">Kembali ke Dashboard</span>
            </a>
            <div class="flex items-center gap-3">
                <i class="fa-solid fa-signature text-blue-500 text-xl"></i>
                <h1 class="font-heading font-bold text-xl tracking-tight text-slate-900">SignCanvas Pro</h1>
            </div>
        </div>
    </header>

    <!-- Main Content -->
    <main class="flex-grow flex flex-col justify-center items-center p-4 z-10 relative">
        <div class="w-full max-w-4xl">
            
            <div class="text-center mb-8">
                <h2 class="text-3xl md:text-4xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-600 mb-3">Tanda Tangan Digital Transparan</h2>
                <p class="text-slate-600 text-sm md:text-base max-w-2xl mx-auto">Gambar tanda tangan Anda pada kanvas di bawah menggunakan mouse atau sentuhan jari. Hasilnya akan disimpan sebagai gambar PNG tanpa latar belakang (transparan).</p>
            </div>

            <div class="glass-panel rounded-3xl p-6 md:p-8 shadow-2xl border border-black/10 flex flex-col md:flex-row gap-8">
                
                <!-- Tools Panel -->
                <div class="md:w-64 flex flex-col gap-6 order-2 md:order-1">
                    
                    <div>
                        <h3 class="text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wider flex items-center gap-2">
                            <i class="fa-solid fa-palette text-blue-400"></i> Warna Tinta
                        </h3>
                        <div class="flex gap-3">
                            <button class="color-btn active" data-color="#000000" style="background-color: #000000; border: 2px solid white;" aria-label="Hitam"></button>
                            <button class="color-btn" data-color="#1e3a8a" style="background-color: #1e3a8a; border: 2px solid transparent;" aria-label="Biru Tua"></button>
                            <button class="color-btn" data-color="#2563eb" style="background-color: #2563eb; border: 2px solid transparent;" aria-label="Biru Terang"></button>
                            <button class="color-btn" data-color="#b91c1c" style="background-color: #b91c1c; border: 2px solid transparent;" aria-label="Merah"></button>
                        </div>
                    </div>

                    <div>
                        <h3 class="text-sm font-semibold text-slate-700 mb-3 uppercase tracking-wider flex items-center gap-2">
                            <i class="fa-solid fa-pen-nib text-indigo-400"></i> Ketebalan Pena
                        </h3>
                        <input type="range" id="pen-width" min="1" max="10" value="3" class="w-full custom-slider mb-2">
                        <div class="flex justify-between text-xs text-slate-500 font-mono">
                            <span>1px</span>
                            <span id="width-display" class="font-bold text-blue-400">3px</span>
                            <span>10px</span>
                        </div>
                    </div>

                    <div class="mt-auto pt-6 border-t border-black/10 space-y-3">
                        <button id="btn-clear" class="w-full bg-slate-100 hover:bg-slate-700 text-white font-semibold py-3 px-4 rounded-xl transition-all border border-black/5 flex items-center justify-center gap-2 group">
                            <i class="fa-solid fa-eraser group-hover:rotate-12 transition-transform"></i> Bersihkan Kanvas
                        </button>
                        <button id="btn-download" class="w-full bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 text-white font-bold py-3 px-4 rounded-xl shadow-[0_0_15px_rgba(37,99,235,0.4)] hover:shadow-[0_0_25px_rgba(37,99,235,0.6)] transform hover:-translate-y-1 transition-all flex items-center justify-center gap-2">
                            <i class="fa-solid fa-download"></i> Simpan PNG Transparan
                        </button>
                    </div>

                </div>

                <!-- Canvas Area -->
                <div class="flex-grow order-1 md:order-2 flex flex-col items-center">
                    <div class="w-full max-w-[600px] aspect-[2/1] relative rounded-xl overflow-hidden shadow-inner border border-slate-700 bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAADFJREFUOE9jZGBgEAFifOQoSv//ZwByYBJDjAZEA8hRjAAxGjBogWjAIIYY1sE1wAgAh35C/f0zL1EAAAAASUVORK5CYII=')] bg-repeat">
                        <!-- Pseudo element for the dotted guide line -->
                        <div class="absolute inset-x-8 bottom-1/4 border-b-2 border-dashed border-slate-300 pointer-events-none opacity-50"></div>
                        <div class="absolute inset-x-0 bottom-4 text-center text-slate-600 text-sm pointer-events-none opacity-30 select-none font-medium">
                            Tanda tangan di atas garis
                        </div>
                        
                        <canvas id="signature-canvas" class="absolute inset-0 w-full h-full cursor-crosshair touch-none"></canvas>
                    </div>
                </div>

            </div>

        </div>
    </main>

    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>


