// label-engine.js - Algorithm to draw and tile labels

document.addEventListener('DOMContentLoaded', () => {
    // Initial calculate
    setTimeout(() => {
        calculateEstimates();
        if(window.generateLabels) window.generateLabels();
    }, 500);
});

window.calculateEstimates = function() {
    const lblW = parseFloat(document.getElementById('label-width').value) || 85;
    const lblH = parseFloat(document.getElementById('label-height').value) || 45;
    
    const paperW = window.paperConfig.wMM;
    const paperH = window.paperConfig.hMM;
    
    const margin = 10; // 10mm margin around paper
    const gapEl = document.getElementById('gap-input');
    const gap = gapEl ? parseFloat(gapEl.value) : 3;
    
    const useW = paperW - (2 * margin);
    const useH = paperH - (2 * margin);
    
    const cols = Math.floor((useW + gap) / (lblW + gap));
    const rows = Math.floor((useH + gap) / (lblH + gap));
    
    let total = 0;
    if (cols > 0 && rows > 0) {
        total = cols * rows;
    }
    
    document.getElementById('est-count').textContent = total;
    
    window.labelLayout = { cols, rows, margin, gap, lblW, lblH };
};

window.generateLabels = function() {
    if (!window.canvasObj) return;
    const canvas = window.canvasObj;
    
    canvas.clear();
    canvas.setBackgroundColor('#ffffff', canvas.renderAll.bind(canvas));
    
    const { cols, rows, margin, gap, lblW, lblH } = window.labelLayout;
    
    if (cols <= 0 || rows <= 0) return;
    
    // Calculate total layout size to center it on paper
    const totalW = (cols * lblW) + ((cols - 1) * gap);
    const totalH = (rows * lblH) + ((rows - 1) * gap);
    
    const startX = margin + ((window.paperConfig.wMM - 2*margin) - totalW) / 2;
    const startY = margin + ((window.paperConfig.hMM - 2*margin) - totalH) / 2;
    
    // Preload custom bg image if needed
    if (window.labelStyle.customBgImg) {
        fabric.Image.fromURL(window.labelStyle.customBgImg, (bgImg) => {
            if (window.labelStyle.characterImg) {
                fabric.Image.fromURL(window.labelStyle.characterImg, (charImg) => {
                    drawGrid(canvas, startX, startY, cols, rows, lblW, lblH, gap, charImg, bgImg);
                });
            } else {
                drawGrid(canvas, startX, startY, cols, rows, lblW, lblH, gap, null, bgImg);
            }
        });
    } else {
        if (window.labelStyle.characterImg) {
            fabric.Image.fromURL(window.labelStyle.characterImg, (charImg) => {
                drawGrid(canvas, startX, startY, cols, rows, lblW, lblH, gap, charImg, null);
            });
        } else {
            drawGrid(canvas, startX, startY, cols, rows, lblW, lblH, gap, null, null);
        }
    }
};

function drawGrid(canvas, startX, startY, cols, rows, lblW, lblH, gap, charImg, bgImg) {
    const EDIT_DPI = 150;
    const mmToPx = EDIT_DPI / 25.4;
    
    window.bgObjects = [];
    const dataList = window.labelDataList || [];
    let dataIdx = 0;
    
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const x = (startX + c * (lblW + gap)) * mmToPx;
            const y = (startY + r * (lblH + gap)) * mmToPx;
            const w = lblW * mmToPx;
            const h = lblH * mmToPx;
            
            let data = dataList[dataIdx];
            dataIdx++;
            
            if (!data) {
                data = { nama: '', kelas: '', pelajaran: '' };
            }
            
            drawSingleLabel(canvas, x, y, w, h, data, charImg, mmToPx, bgImg);
        }
    }
    canvas.renderAll();
}

function drawSingleLabel(canvas, x, y, w, h, data, charImg, mmToPx, bgImg) {
    const style = window.labelStyle;
    // 1. Base Background
    const rx = 3 * mmToPx;
    const bg = new fabric.Rect({
        left: x, top: y, width: w, height: h,
        fill: style.themeBg, rx: rx, ry: rx,
        stroke: style.themeBorder, strokeWidth: 1 * mmToPx
    });
    canvas.add(bg);
    
    let hasCustomBg = false;
    
    // Custom Background Image Support
    if (bgImg && bgImg.getElement()) {
        hasCustomBg = true;
        const clonedBg = new fabric.Image(bgImg.getElement());
        
        const scaleX = w / clonedBg.width;
        const scaleY = h / clonedBg.height;
        let baseScale = 1;
        
        if (style.bgFitMode === 'fit') {
            baseScale = Math.min(scaleX, scaleY);
        } else {
            baseScale = Math.max(scaleX, scaleY); // cover
        }
        
        const finalScale = baseScale * (style.bgZoom || 1);
        
        const offsetX = style.bgOffsetX || 0;
        const offsetY = style.bgOffsetY || 0;
        
        clonedBg.set({
            left: x + w/2 + offsetX,
            top: y + h/2 + offsetY,
            originX: 'center',
            originY: 'center',
            scaleX: finalScale,
            scaleY: finalScale,
            opacity: 1, // Fully opaque, no transparency!
            clipPath: new fabric.Rect({
                left: x, top: y, width: w, height: h,
                rx: rx, ry: rx,
                absolutePositioned: true
            })
        });
        canvas.add(clonedBg);
        if (window.bgObjects) window.bgObjects.push(clonedBg);
    }
    
    // 2. Inner White Box
    const pad = 3 * mmToPx;
    let innerLeft = x + pad;
    let innerWidth = w - (2 * pad);
    
    // If char image exists, reserve left side for it
    if (charImg) {
        const charSpace = w * 0.3; // 30% width for char
        innerLeft += charSpace;
        innerWidth -= charSpace;
    }
    
    const innerTop = y + pad;
    const innerHeight = h - (2 * pad);
    
    // Only draw the inner white box if hideText is false
    if (!style.hideText) {
        const innerBg = new fabric.Rect({
            left: innerLeft, top: innerTop, width: innerWidth, height: innerHeight,
            fill: hasCustomBg ? 'rgba(255, 255, 255, 0.7)' : '#ffffff', 
            rx: 2 * mmToPx, ry: 2 * mmToPx,
            stroke: style.themeBorder, strokeWidth: 1 * mmToPx, strokeDashArray: [3 * mmToPx, 2 * mmToPx]
        });
        canvas.add(innerBg);
    }
    
    // 3. Texts & Lines
    if (!style.hideText) {
        const textPad = 2 * mmToPx;
        const lineH = (innerHeight - (2 * textPad)) / 3; // 3 lines now
        
        const lines = [
            { label: 'Nama:', val: data.nama },
            { label: 'Kelas:', val: data.kelas },
            { label: 'Mapel:', val: data.pelajaran }
        ];
        
        lines.forEach((l, idx) => {
            const lineY = innerTop + textPad + (idx * lineH);
            
            // Label Text
            const lblText = new fabric.Text(l.label, {
                left: innerLeft + textPad,
                top: lineY + (lineH * 0.15),
                fontFamily: 'Inter',
                fontSize: Math.round(3.5 * mmToPx),
                fontWeight: 'bold',
                fill: '#475569'
            });
            canvas.add(lblText);
            
            // Value Text or Dotted Line
            const valX = lblText.left + lblText.width + (1.5 * mmToPx);
            if (l.val && l.val.trim() !== '') {
                const valText = new fabric.Text(l.val, {
                    left: valX,
                    top: lineY + (lineH * 0.15),
                    fontFamily: 'Inter',
                    fontSize: Math.round(4 * mmToPx),
                    fill: '#0f172a',
                    fontWeight: '600'
                });
                canvas.add(valText);
                
                // Underline
                const line = new fabric.Line([valX, lineY + (lineH * 0.8), innerLeft + innerWidth - textPad, lineY + (lineH * 0.8)], {
                    stroke: '#cbd5e1', strokeWidth: 0.5 * mmToPx
                });
                canvas.add(line);
            } else {
                // Dotted line
                const line = new fabric.Line([valX, lineY + (lineH * 0.8), innerLeft + innerWidth - textPad, lineY + (lineH * 0.8)], {
                    stroke: '#94a3b8', strokeWidth: 0.5 * mmToPx, strokeDashArray: [2 * mmToPx, 1 * mmToPx]
                });
                canvas.add(line);
            }
        });
    }
    
    // 4. Character
    if (charImg && charImg.getElement()) {
        const clonedImg = new fabric.Image(charImg.getElement());
        const charSpace = w * 0.3;
        // Fit image into charSpace
        const scale = Math.min(charSpace / clonedImg.width, (h - 2*pad) / clonedImg.height) * 0.9;
        
        clonedImg.set({
            left: x + pad + (charSpace/2),
            top: y + (h/2),
            originX: 'center',
            originY: 'center',
            scaleX: scale,
            scaleY: scale
        });
        canvas.add(clonedImg);
    }
}

// Global Drag Logic for Custom Background
let isDraggingBg = false;
let lastPointer = null;

document.addEventListener('DOMContentLoaded', () => {
    // We wait slightly for canvas to be initialized
    setTimeout(() => {
        if (!window.canvasObj) return;
        
        window.canvasObj.on('mouse:down', function(opt) {
            if (!window.labelStyle.customBgImg) return;
            // Only left click
            if (opt.e && opt.e.button !== undefined && opt.e.button !== 0) return;
            
            isDraggingBg = true;
            lastPointer = window.canvasObj.getPointer(opt.e);
            window.canvasObj.defaultCursor = 'grabbing';
        });

        window.canvasObj.on('mouse:move', function(opt) {
            if (!isDraggingBg || !window.bgObjects || window.bgObjects.length === 0) return;
            
            const pointer = window.canvasObj.getPointer(opt.e);
            const dx = pointer.x - lastPointer.x;
            const dy = pointer.y - lastPointer.y;
            
            window.labelStyle.bgOffsetX = (window.labelStyle.bgOffsetX || 0) + dx;
            window.labelStyle.bgOffsetY = (window.labelStyle.bgOffsetY || 0) + dy;
            
            window.bgObjects.forEach(bg => {
                bg.set({
                    left: bg.left + dx,
                    top: bg.top + dy
                });
            });
            
            window.canvasObj.requestRenderAll();
            lastPointer = pointer;
        });

        window.canvasObj.on('mouse:up', function(opt) {
            isDraggingBg = false;
            window.canvasObj.defaultCursor = 'default';
        });

        window.canvasObj.on('mouse:wheel', function(opt) {
            if (!window.labelStyle.customBgImg || !window.bgObjects || window.bgObjects.length === 0) return;
            
            const evt = opt.e;
            if (evt.ctrlKey || evt.metaKey) return; // let canvas.js handle paper zoom
            
            let delta = evt.deltaY > 0 ? 0.95 : 1.05;
            let currentZoom = window.labelStyle.bgZoom || 1;
            let newZoom = currentZoom * delta;
            
            if (newZoom < 0.1) newZoom = 0.1;
            if (newZoom > 5) newZoom = 5;
            
            let effectiveDelta = newZoom / currentZoom;
            window.labelStyle.bgZoom = newZoom;
            
            window.bgObjects.forEach(bg => {
                bg.set({
                    scaleX: bg.scaleX * effectiveDelta,
                    scaleY: bg.scaleY * effectiveDelta
                });
            });
            window.canvasObj.requestRenderAll();
            
            evt.preventDefault();
            evt.stopPropagation();
        });
    }, 1000);
});
