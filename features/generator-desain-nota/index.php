<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Generator Desain Nota</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'sans-serif'],
                    },
                    colors: {
                        navy: {
                            800: '#1e293b',
                            900: '#0f172a',
                        },
                        gold: {
                            50: '#fefce8',
                            400: '#facc15',
                            500: '#eab308',
                            600: '#ca8a04',
                            700: '#a16207',
                        }
                    }
                }
            }
        }
    </script>
</head>
<body class="bg-slate-50 text-slate-900 min-h-screen flex flex-col">
    <!-- Navbar -->
    <nav class="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div class="flex items-center gap-3">
            <a href="../../dashboard" class="p-2 -ml-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors">
                <i class="fa-solid fa-arrow-left text-lg"></i>
            </a>
            <div>
                <h1 class="font-bold text-slate-900 leading-tight flex items-center gap-2">
                    <i class="fa-solid fa-pen-nib text-indigo-500"></i>
                    Generator Desain Nota
                </h1>
                <p class="text-xs text-slate-500 font-medium mt-0.5">Buat desain template nota siap cetak secara instan</p>
            </div>
        </div>
        <a href="../../dashboard" class="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors font-medium text-sm">
            <i class="fa-solid fa-house"></i>
            <span class="hidden sm:inline">Kembali ke Hub</span>
        </a>
    </nav>

    <!-- Main Content -->
    <main class="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 py-8">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            <!-- Left Column: Controls -->
            <div class="lg:col-span-4 space-y-6">
                
                <!-- Info Toko -->
                <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                    <h2 class="text-base font-bold text-slate-800 mb-4">1. Informasi Toko</h2>
                    
                    <div class="space-y-4">
                        <div>
                            <label class="block text-xs font-bold text-slate-500 mb-1">Logo Toko (Opsional)</label>
                            <input type="file" id="input-logo" accept="image/*" class="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer">
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-slate-500 mb-1">Nama Toko</label>
                            <input type="text" id="input-nama" value="SURYA PRINTING" class="w-full rounded-xl border border-slate-200 p-2.5 shadow-sm outline-none focus:border-indigo-400 text-sm font-bold">
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-slate-500 mb-1">Alamat Toko</label>
                            <input type="text" id="input-alamat" value="Jakarta Pusat" class="w-full rounded-xl border border-slate-200 p-2.5 shadow-sm outline-none focus:border-indigo-400 text-sm">
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-slate-500 mb-1">Kontak / No. HP</label>
                            <input type="text" id="input-kontak" value="0813 15000 100" class="w-full rounded-xl border border-slate-200 p-2.5 shadow-sm outline-none focus:border-indigo-400 text-sm">
                        </div>
                    </div>
                </div>

                <!-- Pengaturan Tema & Tabel -->
                <div class="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                    <h2 class="text-base font-bold text-slate-800 mb-4">2. Tampilan & Ukuran</h2>
                    
                    <div class="space-y-4">
                        <div>
                            <label class="block text-xs font-bold text-slate-500 mb-1">Warna Tema (Garis & Header)</label>
                            <div class="flex items-center gap-3">
                                <input type="color" id="input-color" value="#000000" class="w-10 h-10 rounded cursor-pointer border border-slate-200 p-0.5">
                                <span class="text-sm font-medium text-slate-600" id="color-hex">#000000</span>
                            </div>
                        </div>

                        <!-- OPSI TEKS BAWAH -->
                        <div>
                            <label class="block text-xs font-bold text-slate-500 mb-1">Teks Tanda Tangan Kiri</label>
                            <input type="text" id="input-sign-left" value="Yang Memesan" class="w-full rounded-xl border border-slate-200 p-2.5 shadow-sm outline-none focus:border-indigo-400 text-sm font-medium">
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-slate-500 mb-1">Teks Tanda Tangan Kanan</label>
                            <input type="text" id="input-sign-right" value="Hormat Kami" class="w-full rounded-xl border border-slate-200 p-2.5 shadow-sm outline-none focus:border-indigo-400 text-sm font-medium">
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-slate-500 mb-1">Catatan Bawah (Kotak)</label>
                            <textarea id="input-note" rows="2" class="w-full rounded-xl border border-slate-200 p-2.5 shadow-sm outline-none focus:border-indigo-400 text-xs font-medium resize-none">Barang yang sudah di beli tidak dapat dikembalikan / ditukar kecuali ada perjanjian terlebih dahulu.</textarea>
                        </div>
                        
                        <!-- SETTING UKURAN -->
                        <div class="pt-4 border-t border-slate-200">
                            <label class="block text-xs font-bold text-slate-500 mb-1">Proporsi Ukuran (Otomatis Proporsional)</label>
                            <select 
                                id="select-size"
                                class="w-full rounded-xl border border-slate-200 p-2.5 shadow-sm outline-none focus:border-indigo-400 text-sm font-medium bg-slate-50 focus:bg-white"
                            >
                                <option value="1" data-w="210" data-h="320" data-rows="25">1 Folio (21x32 cm)</option>
                                <option value="1/2H" data-w="210" data-h="160" data-rows="10" selected>1/2 Folio Horizontal (21x16 cm)</option>
                                <option value="1/2V" data-w="105" data-h="320" data-rows="25">1/2 Folio Vertikal (10.5x32 cm)</option>
                                <option value="1/3H" data-w="210" data-h="106.67" data-rows="6">1/3 Folio Horizontal (21x10.6 cm)</option>
                                <option value="1/3V" data-w="105" data-h="210" data-rows="15">1/3 Folio Vertikal (10.5x21 cm)</option>
                                <option value="1/4A" data-w="105" data-h="160" data-rows="12">1/4 Folio Vertikal (10.5x16 cm)</option>
                                <option value="1/4B" data-w="210" data-h="80" data-rows="4">1/4 Folio Horizontal (21x8 cm)</option>
                                <option value="1/6" data-w="105" data-h="106.67" data-rows="6">1/6 Folio Persegi (10.5x10.6 cm)</option>
                                <option value="1/8" data-w="105" data-h="80" data-rows="4">1/8 Folio (10.5x8 cm)</option>
                                <option value="1/10" data-w="105" data-h="64" data-rows="3">1/10 Folio (10.5x6.4 cm)</option>
                            </select>
                        </div>

                        <div>
                            <label class="block text-xs font-bold text-slate-500 mb-1">Jumlah Baris Kosong Tabel</label>
                            <input type="number" id="input-rows" min="1" max="50" step="1" value="10" class="w-full rounded-xl border border-slate-200 p-2.5 shadow-sm outline-none focus:border-indigo-400 text-sm font-bold">
                        </div>
                    </div>
                </div>

                <div class="grid grid-cols-1 gap-3 mt-6">
                    <button 
                        id="btn-download"
                        class="flex w-full items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-3 rounded-xl font-bold text-sm transition-all shadow-lg"
                    >
                        <i class="fa-solid fa-download"></i> Unduh Desain Nota (JPG)
                    </button>
                    <button 
                        id="btn-to-layout"
                        class="flex w-full items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 rounded-xl font-bold text-sm transition-all shadow-lg"
                    >
                        <i class="fa-solid fa-layer-group"></i> Lanjut Susun ke Kertas (Layout)
                    </button>
                    <p class="text-[10px] text-slate-500 text-center px-4 leading-tight">
                        Klik <b>Lanjut Susun</b> untuk langsung mengatur tata letak cetak tanpa perlu mengunduh file secara manual.
                    </p>
                </div>
                
            </div>

            <!-- Right Column: Live Preview -->
            <div class="lg:col-span-8 flex flex-col items-center justify-start">
                <div class="sticky top-24 w-full">
                    <div class="bg-slate-200 rounded-3xl p-4 sm:p-6 shadow-inner border border-slate-300 min-h-[400px] flex flex-col items-center justify-center relative overflow-hidden">
                        
                        <div class="absolute top-4 left-0 w-full flex justify-between items-center px-4 z-10 pointer-events-none">
                            <span class="inline-block bg-white px-3 py-1 rounded-full text-[10px] font-bold text-slate-600 shadow-sm border border-slate-200">
                                LIVE CANVAS PREVIEW
                            </span>
                            <div class="pointer-events-auto bg-white rounded-full px-3 py-1.5 shadow-sm border border-slate-200 flex items-center gap-2">
                                <i class="fa-solid fa-magnifying-glass-minus text-slate-400 text-xs cursor-pointer hover:text-indigo-500 transition-colors" id="btn-zoom-out"></i>
                                <input type="range" id="zoom-slider" min="0.5" max="3" step="0.1" value="1" class="w-24 accent-indigo-500">
                                <i class="fa-solid fa-magnifying-glass-plus text-slate-400 text-xs cursor-pointer hover:text-indigo-500 transition-colors" id="btn-zoom-in"></i>
                            </div>
                        </div>

                        <div id="canvas-wrapper" class="mt-14 w-full h-[65vh] overflow-auto flex justify-center items-start">
                            <canvas 
                                id="preview-canvas"
                                class="bg-white shadow-xl transition-all duration-200 origin-top"
                                style="max-width: 100%; max-height: 100%; object-fit: contain;"
                            ></canvas>
                        </div>
                        
                    </div>
                </div>
            </div>

        </div>
    </main>
    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>
