// script.js
const colorInput = document.getElementById('base-color');
const hexInput = document.getElementById('hex-input');
const glow1 = document.getElementById('glow-1');
const glow2 = document.getElementById('glow-2');
const logoIcon = document.getElementById('logo-icon');

// Palette Containers
const palComp = document.getElementById('pal-comp');
const palAnalog = document.getElementById('pal-analog');
const palTriad = document.getElementById('pal-triad');
const palMono = document.getElementById('pal-mono');

// Toast
const toast = document.getElementById('toast');
const toastColor = document.getElementById('toast-color');
let toastTimeout;

// --- Color Conversion Utilities ---
function hexToHSL(H) {
    let r = 0, g = 0, b = 0;
    if (H.length == 4) {
        r = "0x" + H[1] + H[1];
        g = "0x" + H[2] + H[2];
        b = "0x" + H[3] + H[3];
    } else if (H.length == 7) {
        r = "0x" + H[1] + H[2];
        g = "0x" + H[3] + H[4];
        b = "0x" + H[5] + H[6];
    }
    r /= 255; g /= 255; b /= 255;
    let cmin = Math.min(r,g,b), cmax = Math.max(r,g,b), delta = cmax - cmin, h = 0, s = 0, l = 0;

    if (delta == 0) h = 0;
    else if (cmax == r) h = ((g - b) / delta) % 6;
    else if (cmax == g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
    l = (cmax + cmin) / 2;
    s = delta == 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
    s = +(s * 100).toFixed(1);
    l = +(l * 100).toFixed(1);
    return {h, s, l};
}

function HSLToHex(h,s,l) {
    s /= 100;
    l /= 100;
    let c = (1 - Math.abs(2 * l - 1)) * s,
        x = c * (1 - Math.abs((h / 60) % 2 - 1)),
        m = l - c/2, r = 0, g = 0, b = 0;
    if (0 <= h && h < 60) {r = c; g = x; b = 0;}
    else if (60 <= h && h < 120) {r = x; g = c; b = 0;}
    else if (120 <= h && h < 180) {r = 0; g = c; b = x;}
    else if (180 <= h && h < 240) {r = 0; g = x; b = c;}
    else if (240 <= h && h < 300) {r = x; g = 0; b = c;}
    else if (300 <= h && h < 360) {r = c; g = 0; b = x;}
    r = Math.round((r + m) * 255).toString(16);
    g = Math.round((g + m) * 255).toString(16);
    b = Math.round((b + m) * 255).toString(16);
    if (r.length == 1) r = "0" + r;
    if (g.length == 1) g = "0" + g;
    if (b.length == 1) b = "0" + b;
    return "#" + r + g + b;
}

// Ensure lightness is within bounds
function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
}

// Generate Swatch HTML
function createSwatch(hex) {
    return `
    <div class="color-swatch" style="background-color: ${hex};" onclick="copyHex('${hex}')">
        <i class="fa-regular fa-copy copy-icon"></i>
        <div class="hex-label">${hex}</div>
    </div>`;
}

// Generate Palettes
function generatePalettes(hex) {
    const hsl = hexToHSL(hex);
    
    // Complementary (2 colors, plus 2 variations)
    const compHue = (hsl.h + 180) % 360;
    const comp1 = HSLToHex(compHue, hsl.s, hsl.l);
    const compLight = HSLToHex(compHue, hsl.s, clamp(hsl.l + 20, 0, 100));
    const baseLight = HSLToHex(hsl.h, hsl.s, clamp(hsl.l + 20, 0, 100));
    palComp.innerHTML = createSwatch(hex) + createSwatch(baseLight) + createSwatch(comp1) + createSwatch(compLight);

    // Analogous (5 colors: -60, -30, 0, +30, +60)
    let analogHTML = '';
    for(let i = -60; i <= 60; i+=30) {
        let h = (hsl.h + i + 360) % 360;
        analogHTML += createSwatch(HSLToHex(h, hsl.s, hsl.l));
    }
    palAnalog.innerHTML = analogHTML;

    // Triadic (3 colors: 0, 120, 240)
    const triad1 = HSLToHex((hsl.h + 120) % 360, hsl.s, hsl.l);
    const triad2 = HSLToHex((hsl.h + 240) % 360, hsl.s, hsl.l);
    palTriad.innerHTML = createSwatch(hex) + createSwatch(triad1) + createSwatch(triad2);

    // Monochromatic (5 colors, varying lightness)
    let monoHTML = '';
    const step = 15;
    for(let i = -2; i <= 2; i++) {
        let l = clamp(hsl.l + (i * step), 10, 90);
        monoHTML += createSwatch(HSLToHex(hsl.h, hsl.s, l));
    }
    palMono.innerHTML = monoHTML;

    // Update UI Elements
    glow1.style.backgroundColor = hex + '20'; // 20 hex opacity
    glow2.style.backgroundColor = triad1 + '20';
    logoIcon.style.color = hex;
}

// Copy to Clipboard
window.copyHex = function(hex) {
    navigator.clipboard.writeText(hex).then(() => {
        toastColor.textContent = hex;
        toast.classList.remove('translate-y-24', 'opacity-0');
        
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.add('translate-y-24', 'opacity-0');
        }, 2000);
    });
}

// Event Listeners
colorInput.addEventListener('input', (e) => {
    const hex = e.target.value;
    hexInput.value = hex.replace('#', '').toUpperCase();
    generatePalettes(hex);
});

hexInput.addEventListener('input', (e) => {
    let val = e.target.value.replace('#', '');
    // Allow typing, only update if 6 chars valid hex
    if (/^[0-9A-Fa-f]{6}$/.test(val)) {
        const hex = '#' + val;
        colorInput.value = hex;
        generatePalettes(hex);
    }
});

// Initial Generate
generatePalettes(colorInput.value);
