// script.js
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const uploadUI = document.getElementById('upload-ui');
const previewContainer = document.getElementById('preview-input-container');
const previewImg = document.getElementById('preview-input-img');
const btnReset = document.getElementById('btn-reset');

const btnProcess = document.getElementById('btn-process');
const btnDownload = document.getElementById('btn-download');

const resultPlaceholder = document.getElementById('result-placeholder');
const resultLoading = document.getElementById('result-loading');
const resultImg = document.getElementById('result-img');

const bgColorContainer = document.getElementById('bg-color-container');
const btnBgTransparent = document.getElementById('btn-bg-transparent');
const bgColorPicker = document.getElementById('bg-color-picker');
const btnPresetBgs = document.querySelectorAll('.btn-preset-bg');

let currentFile = null;
let resultBlobUrl = null;
let currentBgColor = 'transparent';
let cropper = null;

function updateBgColor(color) {
    currentBgColor = color;
    
    btnBgTransparent.className = color === 'transparent' 
        ? 'w-8 h-8 rounded-full border-2 border-pink-500 relative overflow-hidden' 
        : 'w-8 h-8 rounded-full border border-slate-300 relative overflow-hidden';

    btnPresetBgs.forEach(btn => {
        btn.className = btn.dataset.color === color 
            ? `btn-preset-bg w-8 h-8 rounded-full border-2 border-pink-500` 
            : `btn-preset-bg w-8 h-8 rounded-full border border-slate-300`;
    });
    
    resultImg.style.backgroundColor = color === 'transparent' ? 'transparent' : color;
}

btnBgTransparent.addEventListener('click', () => updateBgColor('transparent'));
btnPresetBgs.forEach(btn => btn.addEventListener('click', (e) => updateBgColor(e.target.dataset.color)));
bgColorPicker.addEventListener('input', (e) => {
    updateBgColor(e.target.value);
    
    // Remove active state from presets if using custom color
    btnPresetBgs.forEach(btn => btn.className = 'btn-preset-bg w-8 h-8 rounded-full border border-slate-300');
    btnBgTransparent.className = 'w-8 h-8 rounded-full border border-slate-300 relative overflow-hidden';
});

// Drag & Drop Handlers
dropZone.addEventListener('click', (e) => {
    if(e.target === btnReset || e.target.closest('#btn-reset')) return;
    fileInput.click();
});

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('border-pink-500', 'bg-pink-50/50');
});

dropZone.addEventListener('dragleave', (e) => {
    e.preventDefault();
    dropZone.classList.remove('border-pink-500', 'bg-pink-50/50');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('border-pink-500', 'bg-pink-50/50');
    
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
    if (!file.type.startsWith('image/')) {
        alert("Harap unggah file berformat gambar (JPG/PNG/WEBP).");
        return;
    }
    
    // Check size (max 10MB approx)
    if (file.size > 10 * 1024 * 1024) {
        alert("Ukuran gambar terlalu besar. Maksimal 10MB.");
        return;
    }

    currentFile = file;
    
    // Show Preview
    const reader = new FileReader();
    reader.onload = (e) => {
        previewImg.src = e.target.result;
        uploadUI.classList.add('hidden');
        previewContainer.classList.remove('hidden');
        previewContainer.classList.add('flex');
        
        if (cropper) {
            cropper.destroy();
            cropper = null;
        }
        
        cropper = new Cropper(previewImg, {
            viewMode: 2,
            background: false,
            autoCropArea: 1,
            responsive: true,
            restore: false
        });
        
        // Reset result area
        resetResult();
    };
    reader.readAsDataURL(file);
}

btnReset.addEventListener('click', (e) => {
    e.stopPropagation(); // prevent clicking dropzone
    currentFile = null;
    fileInput.value = '';
    
    if (cropper) {
        cropper.destroy();
        cropper = null;
    }
    
    previewImg.src = '';
    previewContainer.classList.add('hidden');
    previewContainer.classList.remove('flex');
    uploadUI.classList.remove('hidden');
    
    resetResult();
});

function resetResult() {
    resultImg.classList.add('hidden');
    resultImg.src = '';
    resultPlaceholder.classList.remove('hidden');
    btnDownload.classList.add('hidden');
    btnDownload.classList.remove('flex');
    bgColorContainer.classList.add('hidden');
    btnProcess.classList.remove('hidden');
    updateBgColor('transparent');
    
    if(resultBlobUrl) {
        URL.revokeObjectURL(resultBlobUrl);
        resultBlobUrl = null;
    }
}

// Process API
btnProcess.addEventListener('click', async () => {
    if (!currentFile || !cropper) {
        alert("Silakan unggah gambar terlebih dahulu.");
        return;
    }

    // Tampilkan loading
    btnProcess.disabled = true;
    resultPlaceholder.classList.add('hidden');
    resultLoading.classList.remove('hidden');

    try {
        // Dapatkan hasil crop
        const canvas = cropper.getCroppedCanvas({
            maxWidth: 2048,
            maxHeight: 2048
        });
        
        if (!canvas) throw new Error("Gagal memotong gambar.");
        
        const croppedBlob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.9));
        
        // Siapkan data
        const formData = new FormData();
        formData.append('image_file', croppedBlob, 'cropped.jpg');

        // Panggil PHP Proxy yang berada di folder api/
        // Jika web ini diakses dari root (misal: localhost/my-web-portfolio/)
        // maka endpoint-nya ../../api/remove-bg.php sesuai lokasi script ini.
        const response = await fetch('../../api/remove-bg.php', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            let errorText = "Gagal memproses gambar.";
            try {
                const errData = await response.json();
                errorText = errData.error || errorText;
            } catch(e) {}
            throw new Error(errorText);
        }

        // Respons sukses berupa blob gambar PNG transparan
        const blob = await response.blob();
        resultBlobUrl = URL.createObjectURL(blob);
        
        // Tampilkan hasil
        resultImg.src = resultBlobUrl;
        resultImg.classList.remove('hidden');
        
        // Tampilkan tombol download, sembunyikan tombol proses
        btnProcess.classList.add('hidden');
        btnDownload.classList.remove('hidden');
        btnDownload.classList.add('flex');
        bgColorContainer.classList.remove('hidden');

    } catch (error) {
        console.error(error);
        alert(error.message || "Gagal terhubung ke server API. Pastikan Anda menjalankan web ini di server lokal (seperti Laragon) atau Hostinger.");
        resetResult();
    } finally {
        resultLoading.classList.add('hidden');
        btnProcess.disabled = false;
    }
});

// Download
btnDownload.addEventListener('click', () => {
    if (!resultBlobUrl) return;
    
    if (currentBgColor === 'transparent') {
        const a = document.createElement('a');
        a.href = resultBlobUrl;
        a.download = `removed_bg_${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    } else {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            
            // Draw background color
            ctx.fillStyle = currentBgColor;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Draw original image on top
            ctx.drawImage(img, 0, 0);
            
            // Export and download
            const dataUrl = canvas.toDataURL('image/png');
            const a = document.createElement('a');
            a.href = dataUrl;
            a.download = `new_bg_${Date.now()}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        };
        img.src = resultBlobUrl;
    }
});
