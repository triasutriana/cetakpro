<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Generator Foto Produk AI</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://unpkg.com/lucide@latest"></script>
    <!-- Google Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@500;600;700;800&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet">
    <style>
        body {
            font-family: 'Inter', sans-serif;
        }
        .font-heading {
            font-family: 'Outfit', sans-serif;
        }
        .pattern-checkerboard {
            background-color: #f1f5f9;
            background-image: 
                linear-gradient(45deg, #e2e8f0 25%, transparent 25%, transparent 75%, #e2e8f0 75%, #e2e8f0),
                linear-gradient(45deg, #e2e8f0 25%, transparent 25%, transparent 75%, #e2e8f0 75%, #e2e8f0);
            background-size: 20px 20px;
            background-position: 0 0, 10px 10px;
        }
        .glass-panel {
            background: rgba(255, 255, 255, 0.9);
            backdrop-filter: blur(10px);
        }
    </style>
</head>
<body class="min-h-screen bg-slate-50 text-slate-900 flex flex-col relative overflow-x-hidden">

    <!-- Background Effects -->
    <div class="fixed inset-0 pointer-events-none z-0">
        <div class="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-500/10 rounded-full blur-[120px]"></div>
        <div class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-amber-500/10 rounded-full blur-[120px]"></div>
    </div>

    <!-- Header -->
    <header class="py-6 px-4 z-10 relative border-b border-black/5 bg-slate-50/50 backdrop-blur-md">
        <div class="max-w-6xl mx-auto flex items-center justify-between">
            <a href="../../dashboard" class="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors group">
                <div class="w-8 h-8 rounded-full bg-black/5 border border-black/10 flex items-center justify-center group-hover:bg-orange-500/20 group-hover:border-orange-500/50 transition-all">
                    <i data-lucide="arrow-left" class="w-4 h-4 group-hover:-translate-x-1 transition-transform"></i>
                </div>
                <span class="font-medium text-sm hidden md:inline">Kembali ke Dashboard</span>
            </a>
            <div class="flex items-center gap-3">
                <i data-lucide="camera" class="text-orange-500 w-6 h-6"></i>
                <h1 class="font-heading font-bold text-xl tracking-tight text-slate-900">AIFotoProduk</h1>
            </div>
        </div>
    </header>

    <!-- Main Content -->
    <main class="flex-grow p-4 z-10 relative">
        <div class="max-w-5xl mx-auto">
            
            <div class="text-center mb-10 mt-4">
                <h2 class="text-3xl md:text-4xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-600 mb-3">Generator Foto Produk AI</h2>
                <p class="text-slate-600 text-sm md:text-base max-w-2xl mx-auto">Ubah latar belakang foto produk Anda secara instan menggunakan AI. Ketikkan suasana yang diinginkan, dan AI akan melakukan keajaibannya.</p>
            </div>

            <div class="glass-panel rounded-3xl p-6 md:p-8 shadow-2xl border border-black/10 flex flex-col md:flex-row gap-8">
                
                <!-- Left: Upload & Prompt Area -->
                <div class="w-full md:w-1/2 flex flex-col gap-6">
                    
                    <div class="space-y-2 flex-grow flex flex-col">
                        <h3 class="text-lg font-bold text-slate-900 flex items-center gap-2"><i data-lucide="upload-cloud" class="w-5 h-5 text-orange-500"></i> 1. Unggah Foto</h3>
                        <div id="dropzone" class="border-2 border-dashed border-slate-300 hover:border-orange-400 bg-white/50 rounded-2xl p-6 flex flex-col items-center justify-center text-center transition-all cursor-pointer min-h-[200px] group relative overflow-hidden flex-grow">
                            
                            <div id="upload-prompt" class="flex flex-col items-center">
                                <div class="w-16 h-16 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                    <i data-lucide="image" class="w-8 h-8"></i>
                                </div>
                                <p class="font-bold text-slate-700 mb-1">Klik atau Tarik Foto Kesini</p>
                                <p class="text-xs text-slate-500">Mendukung JPG, PNG, WEBP (Maks 5MB)</p>
                            </div>
                            
                            <!-- Preview Input Image -->
                            <div id="preview-input-container" class="hidden absolute inset-0 w-full h-full flex flex-col items-center justify-center bg-white">
                                <img id="image-preview" src="" alt="Preview" class="max-w-full max-h-full object-contain p-2">
                            </div>
                            
                            <input type="file" id="file-input" class="hidden" accept="image/png, image/jpeg, image/webp" />
                        </div>
                        <button id="btn-change-image" class="hidden w-full text-xs font-semibold text-orange-600 hover:text-orange-700 py-1 text-right">Ganti Gambar</button>
                    </div>

                    <div class="space-y-2">
                        <h3 class="text-lg font-bold text-slate-900 flex items-center gap-2"><i data-lucide="pen-tool" class="w-5 h-5 text-orange-500"></i> 2. AI Prompt</h3>
                        <textarea id="prompt-input" rows="3" class="w-full border border-slate-300 rounded-xl p-3 text-sm focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none resize-none transition-all placeholder:text-slate-400" placeholder="Contoh: Di atas meja kayu antik dengan secangkir kopi dan cahaya matahari pagi dari jendela."></textarea>
                    </div>

                    <!-- Action Button -->
                    <button id="btn-generate" onclick="generatePhoto()" class="w-full bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold py-3.5 px-6 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                        <i data-lucide="sparkles" class="w-5 h-5"></i>
                        <span id="btn-text">Generate Foto AI</span>
                    </button>
                </div>

                <!-- Right: Result Area -->
                <div class="w-full md:w-1/2 flex flex-col">
                    <h3 class="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2"><i data-lucide="wand-2" class="w-5 h-5 text-amber-500"></i> Hasil AI</h3>
                    
                    <div class="bg-slate-100 rounded-2xl p-4 flex-grow flex flex-col items-center justify-center min-h-[300px] border border-black/5 relative overflow-hidden pattern-checkerboard group">
                        
                        <!-- Initial State -->
                        <div id="empty-state" class="text-center text-slate-400 p-6 z-10 bg-white/80 backdrop-blur-sm rounded-xl border border-slate-200">
                            <i data-lucide="image-plus" class="w-10 h-10 mb-3 mx-auto opacity-50"></i>
                            <p class="text-sm font-medium">Hasil foto AI akan muncul di sini.</p>
                        </div>

                        <!-- Loading State -->
                        <div id="loading-state" class="hidden absolute inset-0 z-20 bg-white/80 backdrop-blur-md flex flex-col items-center justify-center">
                            <div class="relative w-16 h-16 flex items-center justify-center mb-4">
                                <div class="absolute inset-0 border-4 border-orange-200 rounded-full"></div>
                                <div class="absolute inset-0 border-4 border-orange-500 rounded-full border-t-transparent animate-spin"></div>
                                <i data-lucide="sparkles" class="w-5 h-5 text-orange-500 animate-pulse"></i>
                            </div>
                            <p class="font-bold text-slate-700 animate-pulse">Sedang Memproses...</p>
                            <p class="text-xs text-slate-500 mt-1">Menggunakan keajaiban Cloudinary AI</p>
                        </div>

                        <!-- Result Image -->
                        <img id="result-image" src="" alt="AI Result" class="hidden max-w-full max-h-[400px] object-scale-down z-10 drop-shadow-2xl transition-all hover:scale-105">
                        
                    </div>

                    <!-- Download Button -->
                    <button id="btn-download" onclick="downloadImage()" class="hidden w-full mt-4 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 px-6 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2">
                        <i data-lucide="download" class="w-5 h-5"></i> Unduh Hasil
                    </button>
                </div>

            </div>
        </div>
    </main>

    <script>
        lucide.createIcons();

        const dropzone = document.getElementById('dropzone');
        const fileInput = document.getElementById('file-input');
        const uploadPrompt = document.getElementById('upload-prompt');
        const previewContainer = document.getElementById('preview-input-container');
        const imagePreview = document.getElementById('image-preview');
        const btnChangeImage = document.getElementById('btn-change-image');
        
        const promptInput = document.getElementById('prompt-input');
        const btnGenerate = document.getElementById('btn-generate');
        const btnText = document.getElementById('btn-text');

        const emptyState = document.getElementById('empty-state');
        const loadingState = document.getElementById('loading-state');
        const resultImage = document.getElementById('result-image');
        const btnDownload = document.getElementById('btn-download');

        let currentFile = null;

        // Drag & Drop Handlers
        dropzone.addEventListener('click', () => fileInput.click());
        btnChangeImage.addEventListener('click', () => fileInput.click());

        dropzone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropzone.classList.add('border-orange-500', 'bg-orange-50');
        });

        dropzone.addEventListener('dragleave', (e) => {
            e.preventDefault();
            dropzone.classList.remove('border-orange-500', 'bg-orange-50');
        });

        dropzone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropzone.classList.remove('border-orange-500', 'bg-orange-50');
            if (e.dataTransfer.files.length > 0) {
                handleFile(e.dataTransfer.files[0]);
            }
        });

        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                handleFile(e.target.files[0]);
            }
        });

        function handleFile(file) {
            if (!file.type.match('image.*')) {
                alert('Tolong unggah file gambar (JPG, PNG, WebP).');
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                alert('Ukuran file maksimal 5MB. Silakan kompres gambar Anda terlebih dahulu.');
                return;
            }

            currentFile = file;

            const reader = new FileReader();
            reader.onload = (e) => {
                imagePreview.src = e.target.result;
                uploadPrompt.classList.add('hidden');
                previewContainer.classList.remove('hidden');
                btnChangeImage.classList.remove('hidden');
            };
            reader.readAsDataURL(file);
        }

        async function generatePhoto() {
            if (!currentFile) {
                alert('Harap unggah foto produk terlebih dahulu!');
                return;
            }

            const prompt = promptInput.value.trim();
            if (!prompt) {
                alert('Harap masukkan deskripsi latar (AI prompt)!');
                promptInput.focus();
                return;
            }

            // Update UI State
            emptyState.classList.add('hidden');
            resultImage.classList.add('hidden');
            btnDownload.classList.add('hidden');
            loadingState.classList.remove('hidden');
            
            btnGenerate.disabled = true;
            btnText.textContent = 'Memproses...';

            const formData = new FormData();
            formData.append('image', currentFile);
            formData.append('prompt', prompt);

            try {
                const response = await fetch('generate.php', {
                    method: 'POST',
                    body: formData
                });

                const data = await response.json();

                if (!response.ok || data.error) {
                    throw new Error(data.error || 'Terjadi kesalahan pada server API.');
                }

                if (data.success && data.image_url) {
                    showResult(data.image_url);
                } else {
                    throw new Error('Gagal mendapatkan gambar dari API.');
                }

            } catch (err) {
                alert('Error: ' + err.message + '\n\nSilakan periksa API Key atau koneksi internet Anda.');
                loadingState.classList.add('hidden');
                btnGenerate.disabled = false;
                btnText.textContent = 'Generate Foto AI';
                
                if (resultImage.src && resultImage.src !== window.location.href) {
                    resultImage.classList.remove('hidden');
                    btnDownload.classList.remove('hidden');
                } else {
                    emptyState.classList.remove('hidden');
                }
            }
        }

        function showResult(imageUrl) {
            resultImage.onload = () => {
                loadingState.classList.add('hidden');
                resultImage.classList.remove('hidden');
                btnDownload.classList.remove('hidden');
                
                btnGenerate.disabled = false;
                btnText.textContent = 'Generate Foto AI';
            };
            
            resultImage.onerror = () => {
                alert("Gagal memuat gambar dari Cloudinary. Mungkin prompt ditolak atau terjadi timeout.");
                loadingState.classList.add('hidden');
                emptyState.classList.remove('hidden');
                
                btnGenerate.disabled = false;
                btnText.textContent = 'Generate Foto AI';
            };

            resultImage.src = imageUrl;
        }

        async function downloadImage() {
            if (!resultImage.src) return;
            
            try {
                const response = await fetch(resultImage.src);
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.download = 'AI_Product_' + Date.now() + '.jpg';
                link.href = url;
                link.click();
                window.URL.revokeObjectURL(url);
            } catch (e) {
                window.open(resultImage.src, '_blank');
            }
        }
    </script>
</body>
</html>

