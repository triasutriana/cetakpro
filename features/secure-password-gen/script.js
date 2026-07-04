// script.js
const passwordDisplay = document.getElementById('password-display');
const copyBtn = document.getElementById('copy-btn');
const copyTooltip = document.getElementById('copy-tooltip');
const lengthSlider = document.getElementById('length-slider');
const lengthDisplay = document.getElementById('length-display');
const generateBtn = document.getElementById('generate-btn');

const chkUpper = document.getElementById('chk-uppercase');
const chkLower = document.getElementById('chk-lowercase');
const chkNumbers = document.getElementById('chk-numbers');
const chkSymbols = document.getElementById('chk-symbols');

const strengthText = document.getElementById('strength-text');
const entropyText = document.getElementById('entropy-text');
const bars = [
    document.getElementById('strength-bar-1'),
    document.getElementById('strength-bar-2'),
    document.getElementById('strength-bar-3'),
    document.getElementById('strength-bar-4')
];

// Character Sets
const chars = {
    upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lower: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+~`|}{[]:;?><,./-='
};

// Sync Slider and Number
lengthSlider.addEventListener('input', (e) => {
    lengthDisplay.textContent = e.target.value;
    generatePassword();
});

// Checkboxes trigger generation
[chkUpper, chkLower, chkNumbers, chkSymbols].forEach(chk => {
    chk.addEventListener('change', () => {
        // Ensure at least one is checked
        if (!chkUpper.checked && !chkLower.checked && !chkNumbers.checked && !chkSymbols.checked) {
            chk.checked = true; // Revert if trying to uncheck the last one
        }
        generatePassword();
    });
});

function calculateEntropy(length, poolSize) {
    if (poolSize === 0) return 0;
    return Math.floor(length * Math.log2(poolSize));
}

function updateStrengthMeter(entropy) {
    // Reset all bars
    bars.forEach(bar => {
        bar.className = 'h-full w-1/4 transition-all duration-300 bg-slate-700';
    });

    entropyText.textContent = `~ ${entropy} bits of entropy`;

    if (entropy <= 35) {
        strengthText.textContent = 'Sangat Lemah';
        strengthText.className = 'text-xs font-bold uppercase tracking-wider text-red-500';
        bars[0].classList.replace('bg-slate-700', 'bg-red-500');
    } else if (entropy <= 59) {
        strengthText.textContent = 'Lemah';
        strengthText.className = 'text-xs font-bold uppercase tracking-wider text-orange-500';
        bars[0].classList.replace('bg-slate-700', 'bg-orange-500');
        bars[1].classList.replace('bg-slate-700', 'bg-orange-500');
    } else if (entropy <= 89) {
        strengthText.textContent = 'Kuat';
        strengthText.className = 'text-xs font-bold uppercase tracking-wider text-emerald-400';
        bars[0].classList.replace('bg-slate-700', 'bg-emerald-400');
        bars[1].classList.replace('bg-slate-700', 'bg-emerald-400');
        bars[2].classList.replace('bg-slate-700', 'bg-emerald-400');
    } else {
        strengthText.textContent = 'Sangat Kuat';
        strengthText.className = 'text-xs font-bold uppercase tracking-wider text-teal-400 shadow-[0_0_10px_rgba(45,212,191,0.5)]';
        bars[0].classList.replace('bg-slate-700', 'bg-teal-400');
        bars[1].classList.replace('bg-slate-700', 'bg-teal-400');
        bars[2].classList.replace('bg-slate-700', 'bg-teal-400');
        bars[3].classList.replace('bg-slate-700', 'bg-teal-400');
    }
}

function generatePassword() {
    const length = +lengthSlider.value;
    let charPool = '';
    let poolSize = 0;
    
    // Guaranteed characters to satisfy requirements
    let guaranteed = [];

    if (chkUpper.checked) {
        charPool += chars.upper;
        poolSize += 26;
        guaranteed.push(chars.upper[Math.floor(Math.random() * chars.upper.length)]);
    }
    if (chkLower.checked) {
        charPool += chars.lower;
        poolSize += 26;
        guaranteed.push(chars.lower[Math.floor(Math.random() * chars.lower.length)]);
    }
    if (chkNumbers.checked) {
        charPool += chars.numbers;
        poolSize += 10;
        guaranteed.push(chars.numbers[Math.floor(Math.random() * chars.numbers.length)]);
    }
    if (chkSymbols.checked) {
        charPool += chars.symbols;
        poolSize += chars.symbols.length;
        guaranteed.push(chars.symbols[Math.floor(Math.random() * chars.symbols.length)]);
    }

    if (charPool === '') return;

    // Use Web Crypto API for secure random generation
    let password = '';
    const array = new Uint32Array(length - guaranteed.length);
    window.crypto.getRandomValues(array);
    
    for (let i = 0; i < array.length; i++) {
        password += charPool[array[i] % charPool.length];
    }

    // Mix guaranteed characters randomly into the password
    let finalPassword = password.split('');
    guaranteed.forEach(char => {
        const randomPos = Math.floor(Math.random() * (finalPassword.length + 1));
        finalPassword.splice(randomPos, 0, char);
    });

    passwordDisplay.value = finalPassword.join('');
    
    const entropy = calculateEntropy(length, poolSize);
    updateStrengthMeter(entropy);
}

generateBtn.addEventListener('click', () => {
    // Spin icon
    const icon = generateBtn.querySelector('i');
    icon.classList.add('rotate-180');
    setTimeout(() => icon.classList.remove('rotate-180'), 500);
    
    generatePassword();
});

copyBtn.addEventListener('click', async () => {
    if (!passwordDisplay.value) return;
    try {
        await navigator.clipboard.writeText(passwordDisplay.value);
        
        // Show tooltip
        copyTooltip.classList.remove('opacity-0', 'translate-y-2');
        copyBtn.classList.replace('text-slate-300', 'text-emerald-400');
        copyBtn.classList.replace('hover:border-rose-400', 'border-emerald-400');
        
        setTimeout(() => {
            copyTooltip.classList.add('opacity-0', 'translate-y-2');
            copyBtn.classList.replace('text-emerald-400', 'text-slate-300');
            copyBtn.classList.replace('border-emerald-400', 'hover:border-rose-400');
        }, 2000);
    } catch (err) {
        console.error('Failed to copy', err);
    }
});

// Init
generatePassword();
