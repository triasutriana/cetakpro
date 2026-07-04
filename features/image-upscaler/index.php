<?php
require_once '../../auth/check_auth.php';
$userPlan = $_SESSION['plan'] ?? 'basic';
$userRole = $_SESSION['role'] ?? 'user';
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Image Upscaler AI - CetakPro</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <script>
        tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: {
                    colors: { primary: '#0ea5e9' }
                }
            }
        }
    </script>
    <style>
        body { font-family: 'Inter', sans-serif; background-color: #f8fafc; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
    </style>
</head>
<body class="bg-gray-50 text-gray-900 font-sans h-screen flex flex-col">

    <!-- Top Navigation -->
    <header class="bg-white border-b px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm shrink-0">
        <div class="flex items-center gap-4">
            <a href="../../dashboard" class="p-2 hover:bg-gray-100 rounded-full text-gray-600 transition-colors">
                <i class="fa-solid fa-chevron-left text-xl"></i>
            </a>
            <div class="flex items-center gap-3">
                <div class="bg-blue-500 text-white w-10 h-10 rounded-lg flex items-center justify-center">
                    <i class="fa-solid fa-arrow-up-right-dots text-xl"></i>
                </div>
                <div>
                    <h1 class="text-xl font-bold text-gray-800 leading-tight">Image Upscaler AI</h1>
                    <p class="text-sm text-gray-500">Tingkatkan resolusi gambar tanpa pecah.</p>
                </div>
            </div>
        </div>
        
        <div class="flex items-center gap-3">
            <button id="btn-info" class="flex items-center gap-2 px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl transition-colors font-semibold text-sm border border-blue-100 shadow-sm">
                <i class="fa-solid fa-circle-info"></i>
                <span class="hidden sm:inline">Panduan</span>
            </button>
        </div>
    </header>

    <!-- Main Workspace -->
    <main class="flex-1 overflow-y-auto p-4 md:p-8">
        <div class="max-w-6xl mx-auto w-full">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                <!-- Kiri: Area Gambar -->
                <div class="lg:col-span-8 flex flex-col gap-6">
                    
                    <!-- Kondisi Belum Ada Hasil -->
                    <div id="preview-section" class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col min-h-[400px] relative">
                        
                        <!-- Dropzone (Sebelum upload) -->
                        <div id="drop-zone" class="flex-1 border-4 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center hover:bg-gray-50 hover:border-blue-400 transition-colors cursor-pointer p-8">
                            <div class="bg-blue-100 w-20 h-20 rounded-full flex items-center justify-center mb-4 text-blue-500">
                                <i class="fa-solid fa-cloud-arrow-up text-4xl"></i>
                            </div>
                            <h3 class="text-xl font-bold text-gray-800 mb-2">Upload Gambar</h3>
                            <p class="text-gray-500 text-center">Klik atau Drag & Drop gambar kesini</p>
                            <input type="file" id="file-input" accept="image/jpeg, image/png, image/webp" class="hidden">
                        </div>

                        <!-- Pratinjau (Sesudah upload) -->
                        <div id="image-preview-container" class="hidden flex-1 flex-col items-center justify-center relative bg-gray-100 rounded-xl overflow-hidden border border-gray-200">
                            <img id="image-preview" class="max-w-full max-h-[60vh] object-contain block" alt="Preview">
                            <div class="absolute top-3 right-3 z-10">
                                <button id="btn-remove-image" class="bg-red-500 text-white px-3 py-2 rounded-lg hover:bg-red-600 shadow text-sm font-medium flex gap-2 items-center transition-colors">
                                    <i class="fa-solid fa-trash-can"></i> Ganti Foto
                                </button>
                            </div>
                        </div>

                        <!-- Loading State -->
                        <div id="loading-overlay" class="hidden absolute inset-0 bg-white/80 backdrop-blur-sm flex-col items-center justify-center z-20 rounded-2xl">
                            <i class="fa-solid fa-circle-notch fa-spin text-5xl text-blue-500 mb-4"></i>
                            <h3 class="text-xl font-bold text-gray-800">AI Sedang Bekerja...</h3>
                            <p class="text-sm text-gray-500 mt-2">Meningkatkan resolusi dan mempertajam detail gambar.</p>
                        </div>

                    </div>

                    <!-- Kondisi Ada Hasil (Hidden by default) -->
                    <div id="result-section" class="hidden bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex-col">
                        <h3 class="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <i class="fa-solid fa-wand-magic-sparkles text-blue-500"></i> Hasil AI
                        </h3>
                        <div class="bg-gray-100 rounded-xl overflow-hidden flex items-center justify-center p-4 min-h-[400px]">
                            <img id="result-preview" class="max-w-full max-h-[60vh] shadow-sm object-contain" alt="Upscaled Result">
                        </div>
                        <div class="mt-6 flex justify-between items-center">
                            <button id="btn-reset-result" class="text-gray-600 font-medium hover:text-gray-900 px-4 py-2 flex items-center gap-2 transition-colors">
                                <i class="fa-solid fa-arrow-rotate-left"></i> Edit Lagi
                            </button>
                            <button id="btn-download" class="bg-blue-600 text-white font-bold py-3 px-8 rounded-xl shadow-lg hover:bg-blue-700 transition-colors flex items-center gap-2">
                                <i class="fa-solid fa-download"></i> Download Hasil
                            </button>
                        </div>
                    </div>

                </div>

                <!-- Kanan: Settings -->
                <div class="lg:col-span-4 flex flex-col gap-6">
                    <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h3 class="text-lg font-bold text-gray-800 mb-4 border-b border-gray-100 pb-4">Pengaturan Resolusi</h3>
                        
                        <div class="mb-6">
                            <label class="block text-sm font-bold text-gray-700 mb-2">Target Upscale</label>
                            <select id="upscale-target" class="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-gray-50 text-gray-800 font-medium cursor-pointer">
                                <option value="2x">2x Ukuran Asli (Default)</option>
                            </select>
                            <p class="text-xs text-gray-500 mt-2 leading-relaxed">
                                AI akan memperbesar gambar Anda sekaligus memperbaiki detail tekstur dan mengurangi noise/blur.
                            </p>
                        </div>

                        <button id="btn-upscale" disabled class="w-full py-4 rounded-xl font-bold text-white shadow-md flex justify-center items-center gap-2 transition-all bg-gray-400 cursor-not-allowed">
                            <i class="fa-solid fa-wand-magic-sparkles"></i> Mulai Upscale
                        </button>
                    </div>
                </div>

            </div>
        </div>
    </main>

    <!-- Info Modal -->
    <div id="info-modal" class="fixed inset-0 z-[999] flex items-center justify-center p-4 hidden opacity-0 transition-opacity duration-200">
        <div id="info-modal-backdrop" class="absolute inset-0 bg-slate-900/50 backdrop-blur-sm cursor-pointer"></div>
        <div class="relative z-10 bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden transform scale-95 transition-transform duration-200" id="info-modal-content">
            <div class="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-slate-50">
                <h3 class="text-xl font-bold text-slate-800">Panduan Penggunaan</h3>
                <button id="btn-close-info" class="text-slate-400 hover:text-slate-600 transition-colors">
                    <i class="fa-solid fa-xmark text-xl"></i>
                </button>
            </div>
            <div class="px-6 py-6 overflow-y-auto space-y-6">
                <div class="flex gap-4">
                    <div class="w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-bold flex items-center justify-center shrink-0">1</div>
                    <div>
                        <h4 class="font-bold text-slate-800 mb-1">Unggah Gambar</h4>
                        <p class="text-sm text-slate-600 leading-relaxed">Pilih atau seret gambar yang buram atau beresolusi rendah ke area yang disediakan di sebelah kiri.</p>
                    </div>
                </div>
                <div class="flex gap-4">
                    <div class="w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-bold flex items-center justify-center shrink-0">2</div>
                    <div>
                        <h4 class="font-bold text-slate-800 mb-1">Mulai Upscale</h4>
                        <p class="text-sm text-slate-600 leading-relaxed">Klik tombol "Mulai Upscale". AI akan otomatis meningkatkan ukuran gambar hingga 2x lipat dan memulihkan detail.</p>
                    </div>
                </div>
                <div class="flex gap-4">
                    <div class="w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-bold flex items-center justify-center shrink-0">3</div>
                    <div>
                        <h4 class="font-bold text-slate-800 mb-1">Download Hasil</h4>
                        <p class="text-sm text-slate-600 leading-relaxed">Setelah proses selesai, klik tombol Download untuk menyimpan gambar tajam berkualitas tinggi.</p>
                    </div>
                </div>
            </div>
            <div class="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
                <button id="btn-understand-info" class="py-2.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold flex items-center gap-2 transition-colors shadow-sm">
                    Mengerti
                </button>
            </div>
        </div>
    </div>

    <script src="script.js?v=<?= time(); ?>"></script>
</body>
</html>
