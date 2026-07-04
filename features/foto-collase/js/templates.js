// templates.js - Defines Grid Layouts and Template logic

const grids = {
    '1': [{ x: 0, y: 0, w: 1, h: 1 }],
    '2h': [{ x: 0, y: 0, w: 1, h: 0.5 }, { x: 0, y: 0.5, w: 1, h: 0.5 }],
    '2v': [{ x: 0, y: 0, w: 0.5, h: 1 }, { x: 0.5, y: 0, w: 0.5, h: 1 }],
    '3a': [
        { x: 0, y: 0, w: 1, h: 0.5 },
        { x: 0, y: 0.5, w: 0.5, h: 0.5 }, { x: 0.5, y: 0.5, w: 0.5, h: 0.5 }
    ],
    '3b': [
        { x: 0, y: 0, w: 0.333, h: 1 }, { x: 0.333, y: 0, w: 0.333, h: 1 }, { x: 0.666, y: 0, w: 0.334, h: 1 }
    ],
    '4': [
        { x: 0, y: 0, w: 0.5, h: 0.5 }, { x: 0.5, y: 0, w: 0.5, h: 0.5 },
        { x: 0, y: 0.5, w: 0.5, h: 0.5 }, { x: 0.5, y: 0.5, w: 0.5, h: 0.5 }
    ],
    '4b': [
        { x: 0, y: 0, w: 0.666, h: 1 },
        { x: 0.666, y: 0, w: 0.334, h: 0.333 }, { x: 0.666, y: 0.333, w: 0.334, h: 0.333 }, { x: 0.666, y: 0.666, w: 0.334, h: 0.334 }
    ],
    '6': [
        { x: 0, y: 0, w: 0.5, h: 0.333 }, { x: 0.5, y: 0, w: 0.5, h: 0.333 },
        { x: 0, y: 0.333, w: 0.5, h: 0.333 }, { x: 0.5, y: 0.333, w: 0.5, h: 0.333 },
        { x: 0, y: 0.666, w: 0.5, h: 0.334 }, { x: 0.5, y: 0.666, w: 0.5, h: 0.334 }
    ],
    '9': [
        { x: 0, y: 0, w: 0.333, h: 0.333 }, { x: 0.333, y: 0, w: 0.333, h: 0.333 }, { x: 0.666, y: 0, w: 0.334, h: 0.333 },
        { x: 0, y: 0.333, w: 0.333, h: 0.333 }, { x: 0.333, y: 0.333, w: 0.333, h: 0.333 }, { x: 0.666, y: 0.333, w: 0.334, h: 0.333 },
        { x: 0, y: 0.666, w: 0.333, h: 0.334 }, { x: 0.333, y: 0.666, w: 0.333, h: 0.334 }, { x: 0.666, y: 0.666, w: 0.334, h: 0.334 }
    ],
    '12': [
        { x: 0, y: 0, w: 0.333, h: 0.25 }, { x: 0.333, y: 0, w: 0.333, h: 0.25 }, { x: 0.666, y: 0, w: 0.334, h: 0.25 },
        { x: 0, y: 0.25, w: 0.333, h: 0.25 }, { x: 0.333, y: 0.25, w: 0.333, h: 0.25 }, { x: 0.666, y: 0.25, w: 0.334, h: 0.25 },
        { x: 0, y: 0.5, w: 0.333, h: 0.25 }, { x: 0.333, y: 0.5, w: 0.333, h: 0.25 }, { x: 0.666, y: 0.5, w: 0.334, h: 0.25 },
        { x: 0, y: 0.75, w: 0.333, h: 0.25 }, { x: 0.333, y: 0.75, w: 0.333, h: 0.25 }, { x: 0.666, y: 0.75, w: 0.334, h: 0.25 }
    ]
};

const polaroids = {
    'pol-1': [ { x: 0.1, y: 0.1, w: 0.8, h: 0.8 } ],
    'pol-2': [
        { x: 0.05, y: 0.25, w: 0.4, h: 0.5 },
        { x: 0.55, y: 0.25, w: 0.4, h: 0.5 }
    ],
    'pol-4': [
        { x: 0.05, y: 0.05, w: 0.4, h: 0.4 },
        { x: 0.55, y: 0.05, w: 0.4, h: 0.4 },
        { x: 0.05, y: 0.55, w: 0.4, h: 0.4 },
        { x: 0.55, y: 0.55, w: 0.4, h: 0.4 }
    ],
    'pol-6': [
        { x: 0.05, y: 0.05, w: 0.25, h: 0.4 },
        { x: 0.375, y: 0.05, w: 0.25, h: 0.4 },
        { x: 0.7, y: 0.05, w: 0.25, h: 0.4 },
        { x: 0.05, y: 0.55, w: 0.25, h: 0.4 },
        { x: 0.375, y: 0.55, w: 0.25, h: 0.4 },
        { x: 0.7, y: 0.55, w: 0.25, h: 0.4 }
    ]
};

const shapes = {
    'love': [
        // LEFT WING
        { x: 1/26, y: 1/13, w: 3/26, h: 1/13 },  // 1. L_top_tiny
        { x: 0, y: 2/13, w: 4/26, h: 4/13 },     // 2. L_mid_vert
        { x: 1/26, y: 6/13, w: 3/26, h: 2/13 },  // 3. L_bottom_tiny
        { x: 4/26, y: 0, w: 4/26, h: 2/13 },     // 4. L2_top
        { x: 4/26, y: 2/13, w: 4/26, h: 4/13 },  // 5. L2_mid
        { x: 4/26, y: 6/13, w: 4/26, h: 2/13 },  // 6. L2_bottom
        { x: 5/26, y: 8/13, w: 3/26, h: 2/13 },  // 7. L2_far_bottom

        // CENTER
        { x: 8/26, y: 2/13, w: 4/26, h: 2/13 },  // 8. C_top_left
        { x: 14/26, y: 2/13, w: 4/26, h: 2/13 }, // 9. C_top_right
        { x: 8/26, y: 4/13, w: 10/26, h: 7/13 }, // 10. C (Main)
        { x: 11/26, y: 11/13, w: 4/26, h: 2/13 },// 11. C_bottom

        // RIGHT WING
        { x: 18/26, y: 0, w: 4/26, h: 2/13 },    // 12. R2_top
        { x: 18/26, y: 2/13, w: 4/26, h: 4/13 }, // 13. R2_mid
        { x: 18/26, y: 6/13, w: 4/26, h: 2/13 }, // 14. R2_bottom
        { x: 18/26, y: 8/13, w: 3/26, h: 2/13 }, // 15. R2_far_bottom
        { x: 22/26, y: 1/13, w: 3/26, h: 1/13 }, // 16. R_top_tiny
        { x: 22/26, y: 2/13, w: 4/26, h: 4/13 }, // 17. R_mid_vert
        { x: 22/26, y: 6/13, w: 3/26, h: 2/13 }  // 18. R_bottom_tiny
    ]
};

window.activeFrames = [];
window.layoutSettings = { gap: 0, margin: 0, radius: 0 };
let currentLayoutKey = null;
let currentIsPolaroid = false;

document.addEventListener('DOMContentLoaded', () => {
    initTemplateUI();
    initCanvasDrop();
    initGridControls();
    
    const catSelect = document.getElementById('template-category');
    if(catSelect) {
        catSelect.addEventListener('change', () => initTemplateUI());
    }
    
    const filterSelect = document.getElementById('template-filter-count');
    if(filterSelect) {
        filterSelect.addEventListener('change', () => initTemplateUI());
    }
    
    const btnRandom = document.getElementById('btn-generate-random');
    if(btnRandom) {
        btnRandom.addEventListener('click', () => {
            const count = parseInt(document.getElementById('input-random-count').value);
            if(count && count >= 2) {
                const layout = generateRandomLayout(count);
                grids['random'] = layout;
                document.getElementById('template-category').value = 'grid';
                initTemplateUI();
                applyTemplate('random', false);
            }
        });
    }
});

function generateRandomLayout(n) {
    let rects = [{ x: 0, y: 0, w: 1, h: 1 }];
    
    while (rects.length < n) {
        let targetIndex = 0;
        let maxArea = 0;
        for (let i = 0; i < rects.length; i++) {
            let area = rects[i].w * rects[i].h;
            if (area > maxArea) {
                maxArea = area;
                targetIndex = i;
            }
        }
        
        let rect = rects[targetIndex];
        rects.splice(targetIndex, 1);
        
        let splitHoriz = false;
        if (rect.w / rect.h > 1.2) {
            splitHoriz = false; // split left/right
        } else if (rect.h / rect.w > 1.2) {
            splitHoriz = true; // split top/bottom
        } else {
            splitHoriz = Math.random() > 0.5;
        }
        
        if (splitHoriz) {
            rects.push({ x: rect.x, y: rect.y, w: rect.w, h: rect.h / 2 });
            rects.push({ x: rect.x, y: rect.y + rect.h / 2, w: rect.w, h: rect.h / 2 });
        } else {
            rects.push({ x: rect.x, y: rect.y, w: rect.w / 2, h: rect.h });
            rects.push({ x: rect.x + rect.w / 2, y: rect.y, w: rect.w / 2, h: rect.h });
        }
    }
    return rects;
}

function initTemplateUI() {
    const category = document.getElementById('template-category')?.value || 'grid';
    const filterCount = document.getElementById('template-filter-count')?.value || 'all';
    
    const list = document.getElementById('template-list');
    if(!list) return;
    list.innerHTML = ''; 
    
    let source = grids;
    if (category === 'polaroid') source = polaroids;
    else if (category === 'shape') source = shapes;
    
    Object.keys(source).forEach(key => {
        if (filterCount !== 'all') {
            if (source[key].length !== parseInt(filterCount)) return;
        }
        const btn = document.createElement('div');
        btn.className = 'template-thumb aspect-[3/4] bg-white border-2 border-slate-200 rounded-lg p-2 relative flex flex-col justify-between';
        
        const preview = document.createElement('div');
        preview.className = 'w-full h-full relative';
        
        source[key].forEach(rect => {
            const r = document.createElement('div');
            if (category === 'polaroid') {
                r.className = 'absolute bg-white border border-slate-300 shadow-sm flex items-start justify-center pt-1';
                r.style.left = `${rect.x * 100}%`;
                r.style.top = `${rect.y * 100}%`;
                r.style.width = `${rect.w * 100}%`;
                r.style.height = `${rect.h * 100}%`;
                
                const inner = document.createElement('div');
                inner.className = 'bg-slate-200';
                inner.style.width = '90%';
                inner.style.height = '70%';
                r.appendChild(inner);
            } else {
                r.className = 'absolute bg-slate-200 border border-white';
                r.style.left = `${rect.x * 100}%`;
                r.style.top = `${rect.y * 100}%`;
                r.style.width = `${rect.w * 100}%`;
                r.style.height = `${rect.h * 100}%`;
            }
            preview.appendChild(r);
        });

        btn.appendChild(preview);
        btn.addEventListener('click', () => applyTemplate(key, category === 'polaroid'));
        list.appendChild(btn);
    });
}

function applyTemplate(key, isPolaroid = false) {
    if (!window.canvasObj) return;
    const canvas = window.canvasObj;
    
    currentLayoutKey = key;
    currentIsPolaroid = isPolaroid;
    
    // Clear existing
    window.activeFrames.forEach(f => canvas.remove(f));
    window.activeFrames = [];
    
    window.savedCaptions = {};
    const objects = canvas.getObjects();
    objects.forEach(obj => {
        if (obj.isPolaroidBg || obj.isFrameContent || obj.isPolaroidCaption) canvas.remove(obj);
    });
    
    drawLayout();
    
    if (window.uploadedImages && window.uploadedImages.length > 0) {
        window.autoFillTemplate(window.uploadedImages);
    }
}

window.redrawLayout = function() {
    if(!currentLayoutKey) return;
    
    const canvas = window.canvasObj;
    
    window.savedCaptions = window.savedCaptions || {};
    canvas.getObjects().forEach(obj => {
        if (obj.isPolaroidCaption) {
            window.savedCaptions[obj.frameIndex] = obj.text;
        }
    });

    // Save current images in frames
    const currentImages = [];
    canvas.getObjects().forEach(obj => {
        if (obj.isFrameContent) {
            currentImages.push({ frameIndex: obj.parentFrame.frameIndex, src: obj.getSrc() });
            canvas.remove(obj);
        }
    });

    window.activeFrames.forEach(f => canvas.remove(f));
    window.activeFrames = [];
    
    canvas.getObjects().forEach(obj => {
        if (obj.isPolaroidBg || obj.isPolaroidCaption) canvas.remove(obj);
    });
    
    drawLayout();
    
    // Restore images
    currentImages.forEach(imgData => {
        const frame = window.activeFrames.find(f => f.frameIndex === imgData.frameIndex);
        if (frame) {
            fabric.Image.fromURL(imgData.src, (img) => {
                fillFrameWithImage(frame, img);
                canvas.renderAll();
            });
        }
    });
};

function drawLayout() {
    const canvas = window.canvasObj;
    
    let layout;
    if (currentIsPolaroid) {
        layout = polaroids[currentLayoutKey];
    } else if (shapes[currentLayoutKey]) {
        layout = shapes[currentLayoutKey];
    } else {
        layout = grids[currentLayoutKey];
    }
    
    const cw = canvas.width;
    const ch = canvas.height;
    
    const g = window.layoutSettings.gap * 10; // scale up slightly for visual
    const m = window.layoutSettings.margin * 10;
    const r = window.layoutSettings.radius;

    const useCw = cw - (m * 2);
    const useCh = ch - (m * 2);
    
    let drawAreaW = useCw;
    let drawAreaH = useCh;
    let offsetX = m;
    let offsetY = m;

    if (shapes[currentLayoutKey]) {
        // Bentuk khusus seperti 'love' harus mempertahankan rasio 1:1 (persegi)
        // agar proporsi panjang/lebarnya tidak penyok/tertarik saat ganti ukuran kertas.
        const size = Math.min(useCw, useCh);
        drawAreaW = size;
        drawAreaH = size;
        offsetX = m + (useCw - size) / 2;
        offsetY = m + (useCh - size) / 2;
    }

    layout.forEach((rect, i) => {
        const fw = drawAreaW * rect.w - (g/2);
        const fh = drawAreaH * rect.h - (g/2);
        const fx = offsetX + (drawAreaW * rect.x) + (g/4);
        const fy = offsetY + (drawAreaH * rect.y) + (g/4);

        if (currentIsPolaroid) {
            const bg = new fabric.Rect({
                left: fx, top: fy, width: fw, height: fh,
                fill: '#ffffff', stroke: '#e2e8f0', strokeWidth: 1,
                shadow: new fabric.Shadow({ color: 'rgba(0,0,0,0.1)', blur: 15, offsetX: 5, offsetY: 5 }),
                selectable: false, evented: false,
                isPolaroidBg: true, rx: r, ry: r
            });
            canvas.add(bg);
            
            const margin = fw * 0.05;
            const bottomMargin = fh * 0.25; 
            const frame = new fabric.Rect({
                left: fx + margin, top: fy + margin,
                width: fw - (2 * margin), height: fh - margin - bottomMargin,
                fill: '#e2e8f0', stroke: '#cbd5e1', strokeWidth: 1,
                selectable: false, evented: true,
                isFrame: true, frameIndex: i, absolutePositioned: true
            });
            window.activeFrames.push(frame);
            canvas.add(frame);
            bg.sendToBack();
            
            const capText = window.savedCaptions ? (window.savedCaptions[i] || '') : '';
            const caption = new fabric.IText(capText, {
                left: fx + fw / 2,
                top: fy + fh - (bottomMargin * 0.45),
                originX: 'center',
                originY: 'center',
                fontFamily: 'Caveat',
                fontSize: Math.max(12, bottomMargin * 0.35),
                fill: '#374151',
                selectable: false,
                evented: false,
                isPolaroidCaption: true,
                frameIndex: i
            });
            canvas.add(caption);
            frame.captionObj = caption;
            
            
        } else {
            const frame = new fabric.Rect({
                left: fx, top: fy, width: fw, height: fh,
                fill: '#e2e8f0', stroke: '#cbd5e1', strokeWidth: 2,
                selectable: false, evented: true,
                isFrame: true, frameIndex: i, rx: r, ry: r, absolutePositioned: true
            });
            window.activeFrames.push(frame);
            canvas.add(frame);
        }
    });
    
    if (!currentIsPolaroid) {
        window.activeFrames.forEach(f => f.sendToBack());
    }
    
    canvas.renderAll();
}

function initCanvasDrop() {
    const wrapper = document.getElementById('canvas-wrapper');
    const canvas = window.canvasObj;
    if (!wrapper || !canvas) return;

    wrapper.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
    });

    wrapper.addEventListener('drop', (e) => {
        e.preventDefault();
        const indexStr = e.dataTransfer.getData('text/plain');
        if (!indexStr) return;
        
        const index = parseInt(indexStr);
        if (isNaN(index) || !window.uploadedImages[index]) return;
        
        const dataUrl = window.uploadedImages[index];

        // getPointer works with any native MouseEvent containing clientX/Y
        const pointer = canvas.getPointer(e);
        
        let targetFrame = null;
        for (let i = window.activeFrames.length - 1; i >= 0; i--) {
            const f = window.activeFrames[i];
            if (f.containsPoint(pointer)) {
                targetFrame = f;
                break;
            }
        }

        fabric.Image.fromURL(dataUrl, (img) => {
            if (targetFrame) {
                fillFrameWithImage(targetFrame, img);
            } else {
                img.set({
                    left: pointer.x - (img.width/2),
                    top: pointer.y - (img.height/2)
                });
                if(img.width > canvas.width) img.scaleToWidth(canvas.width * 0.5);
                canvas.add(img);
            }
            canvas.renderAll();
        });
    });
}

function fillFrameWithImage(frame, img) {
    const canvas = window.canvasObj;
    
    // Remove existing
    const objects = canvas.getObjects();
    objects.forEach(obj => {
        if (obj.isFrameContent && obj.parentFrame === frame) {
            canvas.remove(obj);
        }
    });

    const scaleX = frame.width / img.width;
    const scaleY = frame.height / img.height;
    const scale = Math.max(scaleX, scaleY);
    
    frame.absolutePositioned = true;

    img.set({
        left: frame.left + frame.width/2,
        top: frame.top + frame.height/2,
        originX: 'center',
        originY: 'center',
        scaleX: scale,
        scaleY: scale,
        clipPath: frame,
        selectable: false, // Cannot select normally
        evented: true, // Needs to be true to capture double clicks
        isFrameContent: true,
        parentFrame: frame,
        baseScale: scale,
        customScale: 1,
        customAngle: 0
    });

    canvas.add(img);
}

// Attach globally for auto-fill and in-frame edit access
window.fillFrameWithImage = fillFrameWithImage;

window.autoFillTemplate = function(images) {
    if (!window.activeFrames.length || !images.length) return;
    
    const canvas = window.canvasObj;
    let imgIndex = 0;
    
    window.activeFrames.forEach((frame) => {
        if (imgIndex < images.length) {
            fabric.Image.fromURL(images[imgIndex], (img) => {
                fillFrameWithImage(frame, img);
                canvas.renderAll();
            });
            imgIndex++;
        }
    });
};

function initGridControls() {
    const sliderGap = document.getElementById('slider-gap');
    const sliderMargin = document.getElementById('slider-margin');
    const sliderRadius = document.getElementById('slider-radius');
    
    const valGap = document.getElementById('val-gap');
    const valMargin = document.getElementById('val-margin');
    const valRadius = document.getElementById('val-radius');

    sliderGap.addEventListener('input', (e) => {
        window.layoutSettings.gap = parseInt(e.target.value);
        valGap.textContent = `${e.target.value} px`;
        window.redrawLayout();
    });

    sliderMargin.addEventListener('input', (e) => {
        window.layoutSettings.margin = parseInt(e.target.value);
        valMargin.textContent = `${e.target.value} px`;
        window.redrawLayout();
    });

    sliderRadius.addEventListener('input', (e) => {
        window.layoutSettings.radius = parseInt(e.target.value);
        valRadius.textContent = e.target.value;
        window.redrawLayout();
    });
}
