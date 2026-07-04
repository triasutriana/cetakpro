document.addEventListener('DOMContentLoaded', () => {
    
    // --- Tabs Logic ---
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => {
                b.classList.remove('active', 'text-blue-600', 'border-b-2', 'border-blue-600');
                b.classList.add('text-slate-500');
            });
            btn.classList.add('active', 'text-blue-600', 'border-b-2', 'border-blue-600');
            btn.classList.remove('text-slate-500');

            tabContents.forEach(content => content.classList.add('hidden'));
            document.getElementById(btn.dataset.tab).classList.remove('hidden');
        });
    });

    // --- DOM Elements ---
    // Inputs
    const sShape = document.getElementById('s-shape');
    const sPreset = document.getElementById('s-preset');
    const sWidth = document.getElementById('s-width');
    const sHeight = document.getElementById('s-height');
    const customSizeContainer = document.getElementById('custom-size-container');
    const sBorder = document.getElementById('s-border');
    const sStrokeWidth = document.getElementById('s-strokewidth');
    const lblStroke = document.getElementById('lbl-stroke');
    
    const tTop = document.getElementById('t-top');
    const tTopSize = document.getElementById('t-top-size');
    const tTopRadius = document.getElementById('t-top-radius');
    
    const tBottom = document.getElementById('t-bottom');
    const tBottomSize = document.getElementById('t-bottom-size');
    const tBottomRadius = document.getElementById('t-bottom-radius');
    
    const tCenter = document.getElementById('t-center');
    const tCenterSize = document.getElementById('t-center-size');

    const fLogo = document.getElementById('f-logo');
    const tLogoSize = document.getElementById('t-logo-size');
    const tLogoY = document.getElementById('t-logo-y');

    const sFont = document.getElementById('s-font');
    const sDivider = document.getElementById('s-divider');
    const sLetterSpacing = document.getElementById('s-letterspacing');
    
    const modeColor = document.getElementById('mode-color');
    const modeMaster = document.getElementById('mode-master');
    const sInkColor = document.getElementById('s-ink-color');
    
    // UI Updates
    const lblRealsize = document.getElementById('lbl-realsize');
    const badgeMode = document.getElementById('badge-mode');
    
    // SVG Elements
    const svgEl = document.getElementById('stamp-svg');
    const stampGroup = document.getElementById('stamp-group');
    
    const pathTop = document.getElementById('path-top');
    const pathBottom = document.getElementById('path-bottom');
    
    const svgBorderOuter = document.getElementById('border-outer');
    const svgBorderInner = document.getElementById('border-inner');
    const svgBorderMid = document.getElementById('border-mid');
    
    const svgTTop = document.getElementById('svg-t-top');
    const svgTBottom = document.getElementById('svg-t-bottom');
    const svgTCenter = document.getElementById('svg-t-center');
    const svgLogo = document.getElementById('svg-logo');
    const svgDivLeft = document.getElementById('svg-div-left');
    const svgDivRight = document.getElementById('svg-div-right');

    let currentMode = 'color'; // 'color' or 'master'
    const PPI = 300; // Pixels per inch for export

    // --- Core Render Logic ---
    function updateStamp() {
        // 1 unit SVG = 0.1 mm (So 10 units = 1 mm)
        // This gives us high coordinate precision
        
        let widthMm = parseFloat(sWidth.value) || 35;
        let heightMm = parseFloat(sHeight.value) || 35;
        let shape = sShape.value;

        lblRealsize.textContent = `${widthMm} x ${heightMm} mm`;
        lblStroke.textContent = sStrokeWidth.value;

        // Calculate viewBox
        // Add 2mm margin on each side (20 units)
        const margin = 20;
        const widthUnits = widthMm * 10;
        const heightUnits = heightMm * 10;
        const vbWidth = widthUnits + (margin * 2);
        const vbHeight = heightUnits + (margin * 2);
        
        const cx = vbWidth / 2;
        const cy = vbHeight / 2;

        svgEl.setAttribute('viewBox', `0 0 ${vbWidth} ${vbHeight}`);
        svgEl.setAttribute('width', vbWidth); // Scaled for display by CSS, but set base
        svgEl.setAttribute('height', vbHeight);

        // Styling
        let strokeW = parseFloat(sStrokeWidth.value) * 2; // scale stroke to units
        let fontStr = sFont.value;
        let lSpacing = sLetterSpacing.value;
        
        // Colors
        let activeColor = currentMode === 'master' ? '#000000' : sInkColor.value;
        stampGroup.setAttribute('stroke', activeColor);
        stampGroup.setAttribute('fill', activeColor);
        
        // Update SVG Logo Filter Color
        let logoFlood = document.getElementById('logo-flood');
        if(logoFlood) logoFlood.setAttribute('flood-color', activeColor);

        // Borders
        let rx = widthUnits / 2;
        let ry = heightUnits / 2;

        let outerShapeDef = '';
        let innerShapeDef = '';
        let midShapeDef = '';

        if (shape === 'circle') {
            let r = Math.min(rx, ry);
            rx = r; ry = r;
            outerShapeDef = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke-width="${strokeW}"/>`;
            innerShapeDef = `<circle cx="${cx}" cy="${cy}" r="${r - strokeW * 1.5 - 2}" fill="none" stroke-width="${strokeW/2}"/>`;
            midShapeDef = `<circle cx="${cx}" cy="${cy}" r="${r * 0.6}" fill="none" stroke-width="${strokeW/2}"/>`;
        } else if (shape === 'oval') {
            outerShapeDef = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke-width="${strokeW}"/>`;
            innerShapeDef = `<ellipse cx="${cx}" cy="${cy}" rx="${rx - strokeW * 1.5 - 2}" ry="${ry - strokeW * 1.5 - 2}" fill="none" stroke-width="${strokeW/2}"/>`;
            midShapeDef = `<ellipse cx="${cx}" cy="${cy}" rx="${rx * 0.6}" ry="${ry * 0.6}" fill="none" stroke-width="${strokeW/2}"/>`;
        } else if (shape === 'rect') {
            outerShapeDef = `<rect x="${cx - rx}" y="${cy - ry}" width="${widthUnits}" height="${heightUnits}" rx="${Math.min(rx, ry)*0.1}" ry="${Math.min(rx, ry)*0.1}" fill="none" stroke-width="${strokeW}"/>`;
            innerShapeDef = `<rect x="${cx - rx + strokeW + 2}" y="${cy - ry + strokeW + 2}" width="${widthUnits - (strokeW*2 + 4)}" height="${heightUnits - (strokeW*2 + 4)}" rx="${Math.min(rx, ry)*0.1}" ry="${Math.min(rx, ry)*0.1}" fill="none" stroke-width="${strokeW/2}"/>`;
            midShapeDef = `<rect x="${cx - rx * 0.6}" y="${cy - ry * 0.6}" width="${widthUnits * 0.6}" height="${heightUnits * 0.6}" rx="${Math.min(rx, ry)*0.1}" ry="${Math.min(rx, ry)*0.1}" fill="none" stroke-width="${strokeW/2}"/>`;
        }

        // Apply Borders
        let bMode = sBorder.value;
        let borderHtml = outerShapeDef;
        if (bMode === 'double') borderHtml += innerShapeDef;
        if (bMode !== 'none' && tCenter.value) {
            // Optional middle divider - let's skip it unless needed, it often makes it too crowded.
            // Many stamps don't use mid border unless requested. We'll leave it out for a cleaner look.
            // borderHtml += midShapeDef; 
        }
        if (bMode === 'none') borderHtml = '';
        
        // We will just replace the elements dynamically
        // Since we need paths for text, let's keep the `<g id="stamp-shapes">` inside stampGroup
        let shapesGroup = document.getElementById('stamp-shapes');
        if(!shapesGroup) {
            shapesGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            shapesGroup.setAttribute('id', 'stamp-shapes');
            stampGroup.insertBefore(shapesGroup, stampGroup.firstChild);
        }
        shapesGroup.innerHTML = borderHtml;

        // Text Melingkar Logic (Approximation for curved paths)
        // Adjust radius by user input
        let topRadiusAdj = parseFloat(tTopRadius.value) * 2;
        let bottomRadiusAdj = parseFloat(tBottomRadius.value) * 2;

        let pathRx = rx * 0.75 + topRadiusAdj;
        let pathRy = ry * 0.75 + topRadiusAdj;
        
        let pathRxB = rx * 0.75 + bottomRadiusAdj;
        let pathRyB = ry * 0.75 + bottomRadiusAdj;

        // Top Path (Left to Right over top)
        pathTop.setAttribute('d', `M ${cx - pathRx},${cy} A ${pathRx},${pathRy} 0 0,1 ${cx + pathRx},${cy}`);
        
        // Bottom Path (Left to Right under bottom, so text reads correctly)
        pathBottom.setAttribute('d', `M ${cx - pathRxB},${cy} A ${pathRxB},${pathRyB} 0 0,0 ${cx + pathRxB},${cy}`);

        // Update Text Elements
        svgTTop.textContent = tTop.value;
        svgTBottom.textContent = tBottom.value;
        svgTCenter.textContent = tCenter.value;

        // Fonts & Sizes
        let topFs = parseFloat(tTopSize.value) * 2;
        let botFs = parseFloat(tBottomSize.value) * 2;
        let cenFs = parseFloat(tCenterSize.value) * 2;

        svgTTop.parentElement.setAttribute('font-family', fontStr);
        svgTTop.parentElement.setAttribute('font-size', topFs);
        svgTTop.parentElement.setAttribute('letter-spacing', lSpacing);

        svgTBottom.parentElement.setAttribute('font-family', fontStr);
        svgTBottom.parentElement.setAttribute('font-size', botFs);
        svgTBottom.parentElement.setAttribute('letter-spacing', lSpacing);

        svgTCenter.setAttribute('font-family', fontStr);
        svgTCenter.setAttribute('font-size', cenFs);
        svgTCenter.setAttribute('letter-spacing', lSpacing);
        // Center alignment tweak vertically based on font size
        svgTCenter.setAttribute('x', cx);
        svgTCenter.setAttribute('y', cy + (cenFs * 0.35)); 

        // Logo Logic
        let logoSize = parseFloat(tLogoSize.value) * 2; // scale visually like fonts
        let logoYOffset = parseFloat(tLogoY.value) * 2;
        svgLogo.setAttribute('width', logoSize);
        svgLogo.setAttribute('height', logoSize);
        svgLogo.setAttribute('x', cx - (logoSize / 2));
        svgLogo.setAttribute('y', cy - (logoSize / 2) + logoYOffset);

        // Dividers
        let div = sDivider.value;
        if(div === 'none') {
            svgDivLeft.classList.add('hidden');
            svgDivRight.classList.add('hidden');
        } else {
            svgDivLeft.classList.remove('hidden');
            svgDivRight.classList.remove('hidden');
            svgDivLeft.textContent = div;
            svgDivRight.textContent = div;
            
            // Positioning dividers
            svgDivLeft.setAttribute('x', cx - rx * 0.85);
            svgDivLeft.setAttribute('y', cy + 10);
            svgDivRight.setAttribute('x', cx + rx * 0.85);
            svgDivRight.setAttribute('y', cy + 10);

            svgDivLeft.setAttribute('font-size', Math.max(topFs, botFs) * 1.2);
            svgDivRight.setAttribute('font-size', Math.max(topFs, botFs) * 1.2);
        }
    }

    // --- Event Listeners ---
    [sShape, sWidth, sHeight, sBorder, sStrokeWidth, tTop, tTopSize, tTopRadius, 
     tBottom, tBottomSize, tBottomRadius, tCenter, tCenterSize, 
     sFont, sDivider, sLetterSpacing, sInkColor, tLogoSize, tLogoY].forEach(el => {
        el.addEventListener('input', updateStamp);
        el.addEventListener('change', updateStamp);
    });

    fLogo.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if(file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                svgLogo.setAttribute('href', event.target.result);
                svgLogo.classList.remove('hidden');
                updateStamp();
            };
            reader.readAsDataURL(file);
        } else {
            svgLogo.classList.add('hidden');
            svgLogo.setAttribute('href', '');
            updateStamp();
        }
    });

    sPreset.addEventListener('change', (e) => {
        if(e.target.value !== 'custom') {
            let [w, h] = e.target.value.split('x');
            sWidth.value = w;
            sHeight.value = h;
            
            // Auto determine shape
            if(sPreset.options[sPreset.selectedIndex].text.includes('Oval')) {
                sShape.value = 'oval';
            } else if(sPreset.options[sPreset.selectedIndex].text.includes('Kotak')) {
                sShape.value = 'rect';
            } else {
                sShape.value = 'circle';
            }
        }
        updateStamp();
    });

    [sWidth, sHeight].forEach(el => {
        el.addEventListener('input', () => {
            sPreset.value = 'custom';
        });
    });

    modeColor.addEventListener('click', () => {
        currentMode = 'color';
        modeColor.classList.add('bg-indigo-100', 'text-indigo-700', 'border-indigo-500');
        modeColor.classList.remove('bg-slate-100', 'text-slate-700', 'border-transparent');
        
        modeMaster.classList.remove('bg-slate-800', 'text-white', 'border-slate-800');
        modeMaster.classList.add('bg-slate-100', 'text-slate-700', 'border-transparent');
        
        badgeMode.textContent = 'MODE SIMULASI';
        badgeMode.className = 'px-3 py-1 rounded-full text-xs font-bold border shadow-sm bg-indigo-100 text-indigo-700 border-indigo-200';
        updateStamp();
    });

    modeMaster.addEventListener('click', () => {
        currentMode = 'master';
        modeMaster.classList.add('bg-slate-800', 'text-white', 'border-slate-800');
        modeMaster.classList.remove('bg-slate-100', 'text-slate-700', 'border-transparent');

        modeColor.classList.remove('bg-indigo-100', 'text-indigo-700', 'border-indigo-500');
        modeColor.classList.add('bg-slate-100', 'text-slate-700', 'border-transparent');
        
        badgeMode.textContent = 'MODE MASTER FILM';
        badgeMode.className = 'px-3 py-1 rounded-full text-xs font-bold border shadow-sm bg-slate-800 text-white border-slate-900';
        updateStamp();
    });

    // --- Export Logic ---
    function getSvgString() {
        const svgClone = svgEl.cloneNode(true);
        // Force master mode style if needed, but it's already there due to UI update
        return new XMLSerializer().serializeToString(svgClone);
    }

    document.getElementById('btn-export-png').addEventListener('click', async () => {
        // High Res Export via Canvas
        // A 35mm stamp = 1.37 inches. At 600 DPI = ~826 pixels.
        const widthMm = parseFloat(sWidth.value) || 35;
        const heightMm = parseFloat(sHeight.value) || 35;
        
        // 1 mm = 0.03937 inches. * 600 DPI
        const scaleFactor = (600 * 0.03937) / 10; // since our base viewBox is mm * 10
        
        const svgString = getSvgString();
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        
        const svgBlob = new Blob([svgString], {type: 'image/svg+xml;charset=utf-8'});
        const url = URL.createObjectURL(svgBlob);
        
        img.onload = function() {
            // Set canvas to physical size at 600 DPI
            canvas.width = svgEl.getAttribute('width') * scaleFactor;
            canvas.height = svgEl.getAttribute('height') * scaleFactor;
            
            // White background for PNG master
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            
            const a = document.createElement('a');
            a.download = `stamp_master_${widthMm}x${heightMm}mm.png`;
            a.href = canvas.toDataURL('image/png', 1.0);
            a.click();
            URL.revokeObjectURL(url);
        };
        img.src = url;
    });

    document.getElementById('btn-export-pdf').addEventListener('click', () => {
        // SVG to PDF using jsPDF is not 100% native for textPaths without svg2pdf.
        // We will fallback to injecting high-res PNG into PDF to ensure accuracy.
        const widthMm = parseFloat(sWidth.value) || 35;
        const heightMm = parseFloat(sHeight.value) || 35;
        
        const scaleFactor = (600 * 0.03937) / 10;
        const svgString = getSvgString();
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        
        const svgBlob = new Blob([svgString], {type: 'image/svg+xml;charset=utf-8'});
        const url = URL.createObjectURL(svgBlob);
        
        img.onload = function() {
            canvas.width = svgEl.getAttribute('width') * scaleFactor;
            canvas.height = svgEl.getAttribute('height') * scaleFactor;
            
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            
            const imgData = canvas.toDataURL('image/jpeg', 1.0);
            
            // Generate PDF matching the physical size of the stamp exactly (with margin)
            const marginMm = 2;
            const pdfW = widthMm + marginMm*2;
            const pdfH = heightMm + marginMm*2;
            
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF({
                orientation: pdfW > pdfH ? 'landscape' : 'portrait',
                unit: 'mm',
                format: [pdfW, pdfH]
            });
            
            pdf.addImage(imgData, 'JPEG', marginMm, marginMm, widthMm, heightMm);
            pdf.save(`stamp_vector_${widthMm}x${heightMm}mm.pdf`);
            URL.revokeObjectURL(url);
        };
        img.src = url;
    });

    // Initial render
    updateStamp();
});
