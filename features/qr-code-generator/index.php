<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>QR Code Generator Pro</title>
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Google Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@500;600;700;800&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet">
    <!-- FontAwesome Icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <!-- QRCode.js CDN -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>

    <link rel="stylesheet" href="style.css?v=<?= time(); ?>">
</head>
<body class="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans relative overflow-x-hidden">
    
    <!-- Background Effects -->
    <div class="fixed inset-0 pointer-events-none z-0">
        <div class="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[120px]"></div>
        <div class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px]"></div>
    </div>

    <!-- Header -->
    <header class="py-6 px-4 z-10 relative border-b border-black/5 bg-slate-50/50 backdrop-blur-md">
        <div class="max-w-6xl mx-auto flex items-center justify-between">
            <a href="../../dashboard" class="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors group">
                <div class="w-8 h-8 rounded-full bg-black/5 border border-black/10 flex items-center justify-center group-hover:bg-indigo-500/20 group-hover:border-indigo-500/50 transition-all">
                    <i class="fa-solid fa-arrow-left text-sm group-hover:-translate-x-1 transition-transform"></i>
                </div>
                <span class="font-medium text-sm hidden md:inline">Kembali ke Dashboard</span>
            </a>
            <div class="flex items-center gap-3">
                <i class="fa-solid fa-qrcode text-indigo-500 text-xl"></i>
                <h1 class="font-heading font-bold text-xl tracking-tight text-slate-900">QRForge</h1>
            </div>
        </div>
    </header>

    <!-- Main Content -->
    <main class="flex-grow p-4 z-10 relative">
        <div class="max-w-6xl mx-auto">
            
            <div class="text-center mb-10 mt-4">
                <h2 class="text-3xl md:text-4xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-blue-600 mb-3">Generator QR Code Cepat</h2>
                <p class="text-slate-600 text-sm md:text-base max-w-2xl mx-auto">Konversi tautan URL, teks, kontak, atau Wi-Fi menjadi matriks kode QR instan. Kustomisasi warna dengan resolusi optimal.</p>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                <!-- Left Column: Controls -->
                <div class="lg:col-span-5 glass-panel rounded-3xl p-6 md:p-8 shadow-2xl border border-black/10 flex flex-col h-fit">
                    <h3 class="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2 border-b border-black/5 pb-4"><i class="fa-solid fa-pen-to-square text-indigo-500"></i> Informasi QR</h3>
                    
                    <div class="space-y-5">
                        
                        <!-- Value Input -->
                        <div>
                            <label class="block text-sm font-semibold text-slate-700 mb-2">Teks atau URL Tujuan <span class="text-red-500">*</span></label>
                            <textarea id="qr-text" rows="3" placeholder="https://contoh-website.com" class="w-full bg-white border border-black/10 focus:border-indigo-500/50 rounded-xl px-4 py-3 text-sm text-slate-900 outline-none resize-none">https://example.com</textarea>
                        </div>

                        <!-- Settings -->
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <label class="block text-sm font-semibold text-slate-700 mb-2">Warna QR</label>
                                <div class="flex items-center gap-3">
                                    <input type="color" id="qr-color-dark" value="#000000" class="h-10 w-10 rounded cursor-pointer border border-black/10 bg-transparent p-0">
                                    <span class="text-xs text-slate-600 font-mono" id="lbl-color-dark">#000000</span>
                                </div>
                            </div>

                            <div>
                                <div class="flex justify-between items-center mb-2">
                                    <label class="text-sm font-semibold text-slate-700">Tingkat Koreksi Error</label>
                                </div>
                                <div class="relative">
                                    <select id="qr-correction" class="w-full bg-white border border-black/10 focus:border-indigo-500/50 rounded-xl px-4 py-3 text-sm text-slate-900 outline-none appearance-none cursor-pointer">
                                        <option value="L">L (Low - 7%)</option>
                                        <option value="M">M (Medium - 15%)</option>
                                        <option value="Q">Q (Quartile - 25%)</option>
                                        <option value="H" selected>H (High - 30%)</option>
                                    </select>
                                    <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-600">
                                        <i class="fa-solid fa-chevron-down text-xs"></i>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Logo Upload -->
                        <div class="mt-4 pt-4 border-t border-black/5">
                            <label class="block text-sm font-semibold text-slate-700 mb-2">Sisipkan Logo Tengah</label>
                            <div class="flex items-center gap-4">
                                <label class="flex-grow flex items-center justify-center gap-2 px-4 py-3 bg-white border border-dashed border-indigo-300 rounded-xl cursor-pointer hover:bg-indigo-50 hover:border-indigo-500 transition-colors">
                                    <i class="fa-solid fa-cloud-arrow-up text-indigo-500"></i>
                                    <span class="text-xs font-medium text-slate-600">Pilih File Logo (PNG/JPG)</span>
                                    <input type="file" id="qr-logo-upload" accept="image/png, image/jpeg" class="hidden">
                                </label>
                                <div id="qr-logo-preview-container" class="hidden relative w-12 h-12 rounded-lg border border-slate-200 overflow-hidden bg-white shrink-0">
                                    <img id="qr-logo-preview" src="" alt="Logo" class="w-full h-full object-contain p-1">
                                    <button id="btn-remove-logo" class="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white rounded-bl flex items-center justify-center text-[10px] hover:bg-red-600 cursor-pointer">
                                        <i class="fa-solid fa-xmark"></i>
                                    </button>
                                </div>
                            </div>
                        </div>

                    </div>
                    
                    <div class="mt-8 pt-6 border-t border-black/5">
                        <button id="btn-generate" class="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 px-6 rounded-xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2">
                            <i class="fa-solid fa-arrows-rotate"></i> Buat QR Code
                        </button>
                    </div>
                </div>

                <!-- Right Column: Canvas & Download -->
                <div class="lg:col-span-7 flex flex-col gap-6">
                    
                    <!-- Preview Card -->
                    <div class="glass-panel rounded-3xl p-8 shadow-2xl border border-black/10 flex-grow flex flex-col items-center justify-center relative overflow-hidden min-h-[400px]">
                        
                        <!-- Decorative grid -->
                        <div class="absolute inset-0 opacity-20 pointer-events-none" style="background-image: linear-gradient(to right, #ccc 1px, transparent 1px), linear-gradient(to bottom, #ccc 1px, transparent 1px); background-size: 30px 30px;"></div>

                        <div class="text-center w-full z-10 flex flex-col items-center">
                            
                            <!-- The QR Container -->
                            <div class="bg-white p-6 md:p-8 rounded-3xl shadow-xl transition-all hover:scale-[1.02] inline-block relative border border-slate-200" id="qr-container-wrapper">
                                <div id="qrcode"></div>
                                <div id="qr-placeholder" class="hidden absolute inset-0 flex flex-col items-center justify-center bg-slate-50 rounded-3xl">
                                    <i class="fa-solid fa-qrcode text-slate-300 text-6xl mb-4"></i>
                                    <p class="text-slate-500 font-medium">QR Code Anda<br>akan muncul di sini</p>
                                </div>
                            </div>

                        </div>
                    </div>

                    <!-- Action Buttons -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <button id="btn-download" class="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold py-4 px-6 rounded-2xl shadow-[0_0_15px_rgba(79,70,229,0.3)] hover:shadow-[0_0_25px_rgba(79,70,229,0.5)] border border-black/10 transition-all hover:-translate-y-1 flex items-center justify-center gap-3 group">
                            <i class="fa-solid fa-download group-hover:animate-bounce"></i> Simpan Gambar (PNG)
                        </button>
                    </div>

                </div>
            </div>

        </div>
    </main>

    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>


