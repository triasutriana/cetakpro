// script.js
const textInput = document.getElementById('text-input');
const charCount = document.getElementById('char-count');
const wordCount = document.getElementById('word-count');
const btnClear = document.getElementById('btn-clear');
const btnCopy = document.getElementById('btn-copy');
const actionBtns = document.querySelectorAll('.action-btn');

const toast = document.getElementById('toast');
const toastMsg = document.getElementById('toast-msg');
let toastTimeout;

// Update Stats
function updateStats() {
    const text = textInput.value;
    charCount.textContent = `${text.length} Karakter`;
    
    // Word count logic
    const words = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
    wordCount.textContent = `${words} Kata`;
}

textInput.addEventListener('input', updateStats);

// Show Toast
function showToast(msg) {
    toastMsg.textContent = msg;
    toast.classList.remove('-translate-y-24', 'opacity-0');
    toast.classList.add('translate-y-4', 'opacity-100');
    
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove('translate-y-4', 'opacity-100');
        toast.classList.add('-translate-y-24', 'opacity-0');
    }, 2500);
}

// Button Actions
btnClear.addEventListener('click', () => {
    textInput.value = '';
    updateStats();
    textInput.focus();
});

btnCopy.addEventListener('click', () => {
    if(!textInput.value) return;
    navigator.clipboard.writeText(textInput.value).then(() => {
        showToast("Teks berhasil disalin!");
    });
});

// String Manipulation Logic
const formatters = {
    upper: (text) => text.toUpperCase(),
    
    lower: (text) => text.toLowerCase(),
    
    title: (text) => {
        return text.toLowerCase().replace(/(?:^|\s|\n|-)\w/g, function(match) {
            return match.toUpperCase();
        });
    },
    
    sentence: (text) => {
        return text.toLowerCase().replace(/(^\s*\w|[\.\!\?]\s*\w)/g, function(match) {
            return match.toUpperCase();
        });
    },
    
    spaces: (text) => {
        // Replace multiple spaces with a single space, but preserve newlines
        return text.replace(/[^\S\r\n]+/g, ' ').trim();
    },
    
    lines: (text) => {
        // Remove empty lines or lines with only spaces
        return text.replace(/^(?=\n)$|^\s*|\s*$|\n\n+/gm, '\n');
    }
};

// Bind actions
actionBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        if(formatters[action] && textInput.value) {
            textInput.value = formatters[action](textInput.value);
            updateStats();
            showToast("Format teks diterapkan!");
        }
    });
});

// Init
updateStats();
