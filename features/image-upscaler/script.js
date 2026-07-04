document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    
    const previewSection = document.getElementById('preview-section');
    const imagePreviewContainer = document.getElementById('image-preview-container');
    const imagePreview = document.getElementById('image-preview');
    const btnRemoveImage = document.getElementById('btn-remove-image');
    
    const resultSection = document.getElementById('result-section');
    const resultPreview = document.getElementById('result-preview');
    const btnResetResult = document.getElementById('btn-reset-result');
    const btnDownload = document.getElementById('btn-download');
    
    const loadingOverlay = document.getElementById('loading-overlay');
    const btnUpscale = document.getElementById('btn-upscale');

    // Modals
    const infoModal = document.getElementById('info-modal');
    const infoModalContent = document.getElementById('info-modal-content');
    const btnInfo = document.getElementById('btn-info');
    const btnCloseInfo = document.getElementById('btn-close-info');
    const btnUnderstandInfo = document.getElementById('btn-understand-info');
    const infoModalBackdrop = document.getElementById('info-modal-backdrop');

    let currentFile = null;
    let upscaledBlobUrl = null;

    // --- Modal Logic ---
    function openInfoModal() {
        infoModal.classList.remove('hidden');
        setTimeout(() => {
            infoModal.classList.remove('opacity-0');
            infoModalContent.classList.remove('scale-95');
        }, 10);
    }

    function closeInfoModal() {
        infoModal.classList.add('opacity-0');
        infoModalContent.classList.add('scale-95');
        setTimeout(() => {
            infoModal.classList.add('hidden');
        }, 200);
    }

    btnInfo.addEventListener('click', openInfoModal);
    btnCloseInfo.addEventListener('click', closeInfoModal);
    btnUnderstandInfo.addEventListener('click', closeInfoModal);
    infoModalBackdrop.addEventListener('click', closeInfoModal);

    // --- Drag & Drop Logic ---
    dropZone.addEventListener('click', () => fileInput.click());

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('border-blue-500', 'bg-blue-50');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('border-blue-500', 'bg-blue-50');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('border-blue-500', 'bg-blue-50');
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFile(e.dataTransfer.files[0]);
        }
    });

    fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files.length > 0) {
            handleFile(e.target.files[0]);
        }
    });

    function handleFile(file) {
        if (!file.type.startsWith('image/')) {
            alert('Harap unggah file gambar yang valid (JPG, PNG).');
            return;
        }

        if (file.size > 10 * 1024 * 1024) { 
            alert('Ukuran file terlalu besar. Maksimal 10MB.');
            return;
        }

        currentFile = file;

        // Tampilkan preview
        const reader = new FileReader();
        reader.onload = (e) => {
            imagePreview.src = e.target.result;
            
            // UI Toggle
            dropZone.classList.add('hidden');
            imagePreviewContainer.classList.remove('hidden');
            imagePreviewContainer.classList.add('flex');
            
            // Enable upscale button
            btnUpscale.disabled = false;
            btnUpscale.classList.remove('bg-gray-400', 'cursor-not-allowed');
            btnUpscale.classList.add('bg-blue-600', 'hover:bg-blue-700');
        };
        reader.readAsDataURL(file);
    }

    btnRemoveImage.addEventListener('click', () => {
        currentFile = null;
        fileInput.value = '';
        imagePreview.src = '';
        
        // UI Toggle
        imagePreviewContainer.classList.add('hidden');
        imagePreviewContainer.classList.remove('flex');
        dropZone.classList.remove('hidden');
        
        // Disable upscale button
        btnUpscale.disabled = true;
        btnUpscale.classList.add('bg-gray-400', 'cursor-not-allowed');
        btnUpscale.classList.remove('bg-blue-600', 'hover:bg-blue-700');
    });

    // --- Upscale Logic ---
    btnUpscale.addEventListener('click', () => {
        if (!currentFile) return;

        // Show loading
        loadingOverlay.classList.remove('hidden');
        loadingOverlay.classList.add('flex');
        btnUpscale.disabled = true;
        btnUpscale.classList.add('opacity-75');
        btnUpscale.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Memproses...';

        // Determine dimensions
        const img = new Image();
        img.onload = async () => {
            const formData = new FormData();
            formData.append('image_file', currentFile);
            
            // Set target width/height to 2x (rounded)
            formData.append('target_width', Math.round(img.width * 2));
            formData.append('target_height', Math.round(img.height * 2));

            try {
                const response = await fetch('../../api/upscale-image.php', {
                    method: 'POST',
                    body: formData
                });

                if (!response.ok) {
                    let errorMsg = 'Gagal memproses gambar.';
                    try {
                        const data = await response.json();
                        if (data.error) errorMsg = data.error;
                    } catch(e) {}
                    throw new Error(errorMsg);
                }

                // Get image blob
                const blob = await response.blob();
                
                if (upscaledBlobUrl) {
                    URL.revokeObjectURL(upscaledBlobUrl);
                }
                upscaledBlobUrl = URL.createObjectURL(blob);

                // Show result
                resultPreview.src = upscaledBlobUrl;
                
                // Toggle UI Sections
                previewSection.classList.add('hidden');
                resultSection.classList.remove('hidden');
                resultSection.classList.add('flex');
                
            } catch (error) {
                alert('Error: ' + error.message);
            } finally {
                loadingOverlay.classList.add('hidden');
                loadingOverlay.classList.remove('flex');
                btnUpscale.disabled = false;
                btnUpscale.classList.remove('opacity-75');
                btnUpscale.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Mulai Upscale';
            }
        };
        img.src = URL.createObjectURL(currentFile);
    });

    // --- Reset & Download ---
    btnResetResult.addEventListener('click', () => {
        // Toggle sections back to preview mode
        resultSection.classList.add('hidden');
        resultSection.classList.remove('flex');
        previewSection.classList.remove('hidden');
        
        // Button reset
        btnUpscale.disabled = false;
        btnUpscale.classList.remove('opacity-75');
        btnUpscale.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Mulai Upscale';

        if (upscaledBlobUrl) {
            URL.revokeObjectURL(upscaledBlobUrl);
            upscaledBlobUrl = null;
        }
    });

    btnDownload.addEventListener('click', () => {
        if (!upscaledBlobUrl) return;
        
        const a = document.createElement('a');
        a.href = upscaledBlobUrl;
        
        const originalName = currentFile.name.substring(0, currentFile.name.lastIndexOf('.')) || currentFile.name;
        a.download = `${originalName}_upscaled.jpg`;
        
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    });
});
