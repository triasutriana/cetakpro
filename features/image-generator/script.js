// --- DOM Elements ---
const generateBtn = document.getElementById('generate-btn');
const translateBtn = document.getElementById('translate-btn');
const promptInput = document.getElementById('prompt-input');
const ratioSelect = document.getElementById('ratio-select');
const loader = document.getElementById('loader');
const loadingText = document.getElementById('loading-text');
const messageBox = document.getElementById('message-box');
const imageDisplay = document.getElementById('image-display');
const generatedImg = document.getElementById('generated-img');
const downloadBtn = document.getElementById('download-btn');
const placeholderText = document.getElementById('placeholder-text');

// --- Utility Functions ---
function showMessage(message, isError = false) {
    messageBox.textContent = message;
    messageBox.className = `p-3 rounded-lg text-sm mb-4 ${isError ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`;
    messageBox.classList.remove('hidden');
}

function hideMessage() {
    messageBox.classList.add('hidden');
}

// --- Core Logic ---
async function generateImage() {
    const prompt = promptInput.value.trim();
    const size = ratioSelect.value;

    if (!prompt) {
        showMessage('Harap masukkan deskripsi gambar yang ingin dibuat.', true);
        promptInput.focus();
        return;
    }

    // Reset UI
    hideMessage();
    imageDisplay.classList.add('hidden');
    placeholderText.classList.add('hidden');
    generateBtn.disabled = true;
    generateBtn.querySelector('span').textContent = 'Memproses...';
    generateBtn.classList.add('opacity-70', 'cursor-not-allowed');
    loader.classList.remove('hidden');
    loadingText.classList.remove('hidden');

    try {
        const formData = new FormData();
        formData.append('prompt', prompt);
        formData.append('size', size); // SQUARE_HD, LANDSCAPE_16_9, dll

        // Panggil proxy lokal untuk menyembunyikan API key
        const response = await fetch('../../api/generate-image.php', { 
            method: 'POST', 
            body: formData 
        });
        
        if (!response.ok) {
            let errorText = `Gagal membuat gambar (HTTP ${response.status}).`;
            try {
                const errorData = await response.json();
                errorText = errorData.error || errorText;
            } catch (e) {
                // Ignore parsing error
            }
            throw new Error(errorText);
        }
        
        // Photoroom mengembalikan gambar langsung
        const imageBlob = await response.blob();
        
        // Buat local URL untuk blob
        const localImageUrl = URL.createObjectURL(imageBlob);
        
        // Tampilkan hasil
        generatedImg.src = localImageUrl;
        
        // Set filename download yang bersih
        const sanitizedPrompt = prompt.substring(0, 30).replace(/[^a-z0-9]/gi, '_').toLowerCase();
        downloadBtn.download = `ai_image_${sanitizedPrompt || 'result'}.png`;
        downloadBtn.href = localImageUrl;
        
        // Tampilkan area gambar
        imageDisplay.classList.remove('hidden');

    } catch (error) {
        console.error('Error generating image:', error);
        showMessage(error.message, true);
        placeholderText.classList.remove('hidden');
    } finally {
        // Kembalikan UI tombol
        generateBtn.disabled = false;
        generateBtn.querySelector('span').textContent = 'Buat Gambar';
        generateBtn.classList.remove('opacity-70', 'cursor-not-allowed');
        loader.classList.add('hidden');
        loadingText.classList.add('hidden');
    }
}

// --- Event Listeners ---
if (translateBtn) {
    translateBtn.addEventListener('click', async () => {
        const text = promptInput.value.trim();
        if (!text) {
            showMessage('Masukkan teks yang ingin diterjemahkan.', true);
            promptInput.focus();
            return;
        }

        const originalText = translateBtn.innerHTML;
        translateBtn.innerHTML = '<svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Menerjemahkan...';
        translateBtn.disabled = true;
        hideMessage();

        try {
            const response = await fetch('../../api/api_translate.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: text })
            });

            if (!response.ok) throw new Error('Gagal menghubungi server terjemahan.');
            
            const data = await response.json();
            if (data.error) throw new Error(data.error);
            if (data.translated_text) {
                promptInput.value = data.translated_text;
            }
        } catch (e) {
            showMessage(e.message, true);
        } finally {
            translateBtn.innerHTML = originalText;
            translateBtn.disabled = false;
        }
    });
}

generateBtn.addEventListener('click', generateImage);

// Dukung tekan Enter untuk generate (jika tidak sedang mengetik multiline/shift+enter)
promptInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        generateImage();
    }
});