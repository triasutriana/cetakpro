// script.js
const inputs = {
    value: document.getElementById('bc-value'),
    format: document.getElementById('bc-format'),
    lineColor: document.getElementById('bc-linecolor'),
    bgColor: document.getElementById('bc-bgcolor'),
    displayVal: document.getElementById('bc-displayval')
};

const labels = {
    lineColor: document.getElementById('lbl-linecolor'),
    bgColor: document.getElementById('lbl-bgcolor')
};

const errorMsg = document.getElementById('bc-error');
const svgCanvas = document.getElementById('barcode-svg');
const svgContainer = document.getElementById('svg-container');

const btnPng = document.getElementById('btn-download-png');
const btnSvg = document.getElementById('btn-download-svg');

// Render Function
function renderBarcode() {
    const val = inputs.value.value.trim() || '1CLICK-2026';
    const format = inputs.format.value;
    const lColor = inputs.lineColor.value;
    const bColor = inputs.bgColor.value;
    const display = inputs.displayVal.checked;

    labels.lineColor.textContent = lColor;
    labels.bgColor.textContent = bColor;
    svgContainer.style.backgroundColor = bColor;

    try {
        errorMsg.classList.add('hidden');
        inputs.value.classList.remove('border-red-500', 'text-red-400');

        JsBarcode("#barcode-svg", val, {
            format: format,
            lineColor: lColor,
            background: bColor, // Used for internal svg, but we also color container
            width: 2,
            height: 100,
            displayValue: display,
            margin: 10,
            font: "monospace",
            fontSize: 16
        });
        
        btnPng.disabled = false;
        btnSvg.disabled = false;
        btnPng.classList.remove('opacity-50', 'cursor-not-allowed');
        btnSvg.classList.remove('opacity-50', 'cursor-not-allowed');

    } catch (e) {
        // Format error (e.g. letters in EAN13)
        errorMsg.querySelector('span').textContent = "Format " + format + " tidak valid untuk input ini.";
        errorMsg.classList.remove('hidden');
        inputs.value.classList.add('border-red-500', 'text-red-400');
        
        btnPng.disabled = true;
        btnSvg.disabled = true;
        btnPng.classList.add('opacity-50', 'cursor-not-allowed');
        btnSvg.classList.add('opacity-50', 'cursor-not-allowed');
    }
}

// Event Listeners
Object.values(inputs).forEach(inp => {
    inp.addEventListener('input', renderBarcode);
    inp.addEventListener('change', renderBarcode);
});

// Download SVG
btnSvg.addEventListener('click', () => {
    if(btnSvg.disabled) return;
    
    // Get SVG data
    const svgData = new XMLSerializer().serializeToString(svgCanvas);
    const blob = new Blob([svgData], {type: "image/svg+xml;charset=utf-8"});
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `barcode_${inputs.format.value}_${Date.now()}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
});

// Download PNG (via Canvas)
btnPng.addEventListener('click', () => {
    if(btnPng.disabled) return;

    const svgData = new XMLSerializer().serializeToString(svgCanvas);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    
    img.onload = function() {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.fillStyle = inputs.bgColor.value;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        
        const pngUrl = canvas.toDataURL("image/png");
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `barcode_${inputs.format.value}_${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };
    
    // Encode SVG to base64
    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
});

// Initial Render
renderBarcode();
