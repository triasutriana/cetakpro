const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const btnSelectFile = document.getElementById('btn-select-file');
const uploadPrompt = document.getElementById('upload-prompt');
const imagePreviewContainer = document.getElementById('image-preview-container');
const imagePreview = document.getElementById('image-preview');
const btnChangeImage = document.getElementById('btn-change-image');
const customPromptInput = document.getElementById('custom-prompt');

const emptyState = document.getElementById('empty-state');
const loadingState = document.getElementById('loading-state');
const resultText = document.getElementById('result-text');
const resultActions = document.getElementById('result-actions');
const btnCopy = document.getElementById('btn-copy');
const copyToast = document.getElementById('copy-toast');
const btnExtract = document.getElementById('btn-extract');

let currentFile = null;
let base64Image = null;

// Drag events
dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('dragover');
});

dropZone.addEventListener('dragleave', (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    if (e.dataTransfer.files.length > 0) {
        handleFile(e.dataTransfer.files[0]);
    }
});

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFile(e.target.files[0]);
    }
});

btnChangeImage.addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput.click();
});

async function handleFile(file) {
    if (!file.type.match('image/jpeg') && !file.type.match('image/png') && !file.type.match('image/webp')) {
        alert('Format file tidak didukung. Harap unggah JPG, PNG, atau WebP.');
        return;
    }
    
    currentFile = file;

    // Show preview & convert to base64
    const reader = new FileReader();
    reader.onload = (e) => {
        base64Image = e.target.result;
        imagePreview.src = base64Image;
        uploadPrompt.classList.add('hidden');
        btnSelectFile.classList.add('hidden');
        
        imagePreviewContainer.classList.remove('hidden');
        imagePreviewContainer.classList.add('flex');
        void imagePreviewContainer.offsetWidth;
        imagePreviewContainer.classList.remove('opacity-0');
    };
    reader.readAsDataURL(file);

    resetResultState();
}

async function generatePrompt() {
    if (!base64Image || !currentFile) {
        alert('Harap unggah gambar terlebih dahulu!');
        return;
    }
    
    // Prepare UI for generation
    emptyState.classList.add('hidden');
    resultText.classList.add('hidden');
    resultActions.style.display = 'none';
    
    loadingState.classList.remove('hidden');
    loadingState.classList.remove('opacity-0');
    
    btnExtract.disabled = true;
    btnExtract.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Memproses...';

    const payload = {
        image_base64: base64Image,
        mime_type: currentFile.type,
        prompt: customPromptInput.value
    };

    try {
        const response = await fetch('../../api/api_image_to_prompt.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });
        
        const data = await response.json();
        
        if (!response.ok || data.error) {
            throw new Error(data.error || 'Terjadi kesalahan saat memproses gambar.');
        }

        if (data.success && data.data) {
            showResult(data.data);
        } else {
            throw new Error('Format respon tidak valid dari server.');
        }

    } catch (err) {
        alert('Error: ' + err.message);
        resetResultState();
    } finally {
        btnExtract.disabled = false;
        btnExtract.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Generate Prompt AI';
    }
}

function showResult(text) {
    loadingState.classList.add('hidden');
    emptyState.classList.add('hidden');
    
    resultText.value = text;
    resultText.classList.remove('hidden');
    
    resultActions.style.display = 'flex';
    btnCopy.classList.remove('hidden');
    
    copyToClipboard(text, true);
}

function resetResultState() {
    loadingState.classList.add('hidden');
    resultText.classList.add('hidden');
    resultActions.style.display = 'none';
    
    emptyState.classList.remove('hidden');
    emptyState.classList.remove('opacity-0');
}

function copyToClipboard(text, isAuto = false) {
    navigator.clipboard.writeText(text).then(() => {
        if (isAuto) {
            copyToast.textContent = 'Tersalin otomatis!';
        } else {
            copyToast.textContent = 'Disalin!';
        }
        
        copyToast.classList.remove('hidden');
        void copyToast.offsetWidth;
        copyToast.classList.remove('opacity-0');
        
        setTimeout(() => {
            copyToast.classList.add('opacity-0');
            setTimeout(() => {
                copyToast.classList.add('hidden');
            }, 300);
        }, 3000);
    }).catch(err => {
        console.error('Failed to copy text: ', err);
    });
}

btnCopy.addEventListener('click', () => {
    copyToClipboard(resultText.value, false);
});
