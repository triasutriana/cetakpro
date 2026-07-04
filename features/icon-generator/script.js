document.addEventListener("DOMContentLoaded", () => {
    const grid = document.getElementById('iconsGrid');
    const resultCount = document.getElementById('resultCount');
    const searchInput = document.getElementById('searchInput');
    
    // Sliders & inputs
    const colorPicker = document.getElementById('colorPicker');
    const colorHex = document.getElementById('colorHex');
    const sizeSlider = document.getElementById('sizeSlider');
    const sizeVal = document.getElementById('sizeVal');
    const strokeSlider = document.getElementById('strokeSlider');
    const strokeVal = document.getElementById('strokeVal');
    
    // Modal
    const modal = document.getElementById('downloadModal');
    const modalContent = document.getElementById('downloadModalContent');
    const modalIconName = document.getElementById('modalIconName');
    const modalPreviewBox = document.getElementById('modalPreviewBox');
    
    let currentIconName = '';
    
    // Config
    let config = {
        color: '#0f172a',
        size: 24,
        stroke: 2
    };

    function camelToKebab(str) {
        return str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
    }

    // Wait for lucide to be available
    let allIcons = [];
    if (window.lucide && window.lucide.icons) {
        allIcons = Object.keys(lucide.icons).map(key => {
            return {
                key: key,
                kebab: camelToKebab(key)
            };
        });
    }

    // Render initially
    function renderIcons(filter = '') {
        grid.innerHTML = '';
        let count = 0;
        let html = '';
        const limit = 400; // Limit to avoid DOM freeze
        
        for (let i = 0; i < allIcons.length; i++) {
            if (filter && !allIcons[i].kebab.includes(filter)) continue;
            
            html += `
                <button class="icon-card bg-white border border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center gap-3 cursor-pointer text-slate-600 hover:text-brand-600" onclick="openModal('${allIcons[i].kebab}')" title="${allIcons[i].kebab}">
                    <i data-lucide="${allIcons[i].kebab}"></i>
                    <span class="text-[10px] font-medium truncate w-full text-center">${allIcons[i].kebab}</span>
                </button>
            `;
            count++;
            if(count >= limit) break; // prevent huge DOM
        }
        
        grid.innerHTML = html;
        if(window.lucide) {
            lucide.createIcons({
                attrs: {
                    stroke: config.color,
                    'stroke-width': config.stroke,
                    width: config.size,
                    height: config.size
                }
            });
        }
        
        resultCount.textContent = `Memuat ${count} ikon ${filter ? 'untuk "' + filter + '"' : ''}`;
    }

    // Initialize
    setTimeout(() => {
        if(allIcons.length === 0 && window.lucide) {
            allIcons = Object.keys(lucide.icons).map(key => ({ key, kebab: camelToKebab(key) }));
        }
        renderIcons();
    }, 200);

    // Debounce search
    let searchTimeout;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            renderIcons(e.target.value.toLowerCase().trim());
        }, 300);
    });

    // Style Updaters
    function updateGridStyles() {
        const svgs = grid.querySelectorAll('svg');
        svgs.forEach(svg => {
            svg.setAttribute('stroke', config.color);
            svg.setAttribute('stroke-width', config.stroke);
            svg.setAttribute('width', config.size);
            svg.setAttribute('height', config.size);
        });
    }

    function updatePreviewStyle() {
        const svg = modalPreviewBox.querySelector('svg');
        if (svg) {
            svg.setAttribute('stroke', config.color);
            svg.setAttribute('stroke-width', config.stroke);
            // Show larger in preview, minimum 48px
            const previewSize = Math.max(64, config.size * 2);
            svg.setAttribute('width', previewSize);
            svg.setAttribute('height', previewSize);
        }
    }

    // Listeners
    colorPicker.addEventListener('input', (e) => {
        config.color = e.target.value;
        colorHex.value = e.target.value;
        updateGridStyles();
        updatePreviewStyle();
    });
    
    colorHex.addEventListener('input', (e) => {
        if (/^#[0-9A-F]{6}$/i.test(e.target.value)) {
            config.color = e.target.value;
            colorPicker.value = e.target.value;
            updateGridStyles();
            updatePreviewStyle();
        }
    });

    sizeSlider.addEventListener('input', (e) => {
        config.size = e.target.value;
        sizeVal.textContent = config.size + 'px';
        updateGridStyles();
        updatePreviewStyle();
    });

    strokeSlider.addEventListener('input', (e) => {
        config.stroke = e.target.value;
        strokeVal.textContent = config.stroke;
        updateGridStyles();
        updatePreviewStyle();
    });

    // Modal
    window.openModal = function(iconName) {
        currentIconName = iconName;
        modalIconName.textContent = iconName;
        
        // Render preview icon
        modalPreviewBox.innerHTML = `<i data-lucide="${iconName}"></i>`;
        lucide.createIcons({
            root: modalPreviewBox
        });
        
        updatePreviewStyle();
        
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        setTimeout(() => {
            modal.classList.remove('opacity-0');
            modalContent.classList.remove('scale-95');
        }, 10);
    }

    function closeModal() {
        modal.classList.add('opacity-0');
        modalContent.classList.add('scale-95');
        setTimeout(() => {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }, 200);
    }

    document.getElementById('closeModalBtn').addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    // Get final SVG string
    function getFinalSvgString() {
        const svg = modalPreviewBox.querySelector('svg').cloneNode(true);
        // Reset to actual requested size for export
        svg.setAttribute('width', config.size);
        svg.setAttribute('height', config.size);
        return svg.outerHTML;
    }

    // Actions
    document.getElementById('btnCopySvg').addEventListener('click', () => {
        const svgString = getFinalSvgString();
        navigator.clipboard.writeText(svgString).then(() => {
            showToast('Kode SVG berhasil disalin!');
        });
    });

    document.getElementById('btnDownloadSvg').addEventListener('click', () => {
        const svgString = getFinalSvgString();
        const blob = new Blob([svgString], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `lucide-${currentIconName}.svg`;
        a.click();
        URL.revokeObjectURL(url);
    });

    document.getElementById('btnDownloadPng').addEventListener('click', () => {
        const svgString = getFinalSvgString();
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = config.size;
        canvas.height = config.size;
        
        const img = new Image();
        const svg64 = btoa(unescape(encodeURIComponent(svgString)));
        const b64Start = 'data:image/svg+xml;base64,';
        const image64 = b64Start + svg64;
        
        img.onload = function() {
            ctx.drawImage(img, 0, 0);
            const a = document.createElement('a');
            a.download = `lucide-${currentIconName}.png`;
            a.href = canvas.toDataURL('image/png');
            a.click();
        };
        img.src = image64;
    });

    // Toast
    function showToast(msg) {
        const toast = document.getElementById('toast');
        const toastMsg = document.getElementById('toastMsg');
        toastMsg.textContent = msg;
        toast.classList.remove('translate-y-20', 'opacity-0');
        setTimeout(() => {
            toast.classList.add('translate-y-20', 'opacity-0');
        }, 3000);
    }
});
