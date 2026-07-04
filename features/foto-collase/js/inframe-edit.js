// inframe-edit.js - Handles double click to edit, pan, zoom, rotate of images inside frames

let editingImage = null;

document.addEventListener('DOMContentLoaded', () => {
    initInFrameEdit();
});

function initInFrameEdit() {
    const canvas = window.canvasObj;
    
    canvas.on('mouse:down', (options) => {
        const target = options.target;
        if (!target) return;
        
        if (target.isFrameContent && target !== editingImage) {
            if (editingImage) {
                exitEditMode();
            }
            enterEditMode(target);
        }
    });

    canvas.on('mouse:wheel', (options) => {
        if (!editingImage) return;
        options.e.preventDefault();
        options.e.stopPropagation();

        const zoomAmount = 5;
        let currentPercent = parseInt(document.getElementById('slider-zoom').value);

        if (options.e.deltaY < 0) {
            currentPercent += zoomAmount;
        } else {
            currentPercent -= zoomAmount;
        }

        currentPercent = Math.max(10, Math.min(300, currentPercent));
        
        const sliderZoom = document.getElementById('slider-zoom');
        sliderZoom.value = currentPercent;
        sliderZoom.dispatchEvent(new Event('input'));
    });

    canvas.on('mouse:dblclick', (options) => {
        if (!editingImage) return;
        
        let currentAngle = parseInt(document.getElementById('slider-rotate').value);
        currentAngle += 90;
        if (currentAngle > 180) currentAngle -= 360; // Keep within slider bounds -180 to 180
        
        const sliderRotate = document.getElementById('slider-rotate');
        sliderRotate.value = currentAngle;
        sliderRotate.dispatchEvent(new Event('input'));
    });

    const btnDone = document.getElementById('btn-inframe-done');
    btnDone.addEventListener('click', exitEditMode);
    
    // Attach to window so canvas.js can call it when clicking outside
    window.exitInFrameEdit = exitEditMode;

    initEditControls();
}

function enterEditMode(img) {
    const canvas = window.canvasObj;
    editingImage = img;
    
    // Make image selectable and draggable (Pan)
    img.set({
        selectable: true,
        hasControls: false, // Don't show resize handles, use sliders instead
        hasBorders: true,
        borderColor: '#4f46e5',
        borderDashArray: [5, 5]
    });
    
    canvas.setActiveObject(img);
    
    // Sembunyikan panel switch seperti permintaan user
    // document.getElementById('props-document').classList.add('hidden');
    // document.getElementById('props-inframe').classList.remove('hidden');
    
    // Caption logic
    const containerCaption = document.getElementById('container-caption');
    const inputCaption = document.getElementById('input-caption');
    
    if (img.parentFrame && img.parentFrame.captionObj) {
        if(containerCaption) containerCaption.classList.remove('hidden');
        if(inputCaption) inputCaption.value = img.parentFrame.captionObj.text || '';
    } else {
        if(containerCaption) containerCaption.classList.add('hidden');
        if(inputCaption) inputCaption.value = '';
    }
    
    canvas.renderAll();
}

function exitEditMode() {
    if (!editingImage) return;
    
    const canvas = window.canvasObj;
    
    editingImage.set({
        selectable: false,
        hasBorders: false
    });
    
    canvas.discardActiveObject();
    editingImage = null;
    
    // Restore UI
    // document.getElementById('props-document').classList.remove('hidden');
    // document.getElementById('props-inframe').classList.add('hidden');
    
    canvas.renderAll();
}

// Tambahkan Delete Key Listener
document.addEventListener('keydown', (e) => {
    if ((e.key === 'Delete' || e.key === 'Backspace') && editingImage) {
        // Make sure we are not typing in an input
        if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
            const canvas = window.canvasObj;
            canvas.remove(editingImage);
            exitEditMode();
        }
    }
});

function initEditControls() {
    const sliderZoom = document.getElementById('slider-zoom');
    const sliderRotate = document.getElementById('slider-rotate');
    const valZoom = document.getElementById('val-zoom');
    const valRotate = document.getElementById('val-rotate');
    const canvas = window.canvasObj;

    sliderZoom.addEventListener('input', (e) => {
        if (!editingImage) return;
        const percent = parseInt(e.target.value);
        valZoom.textContent = `${percent}%`;
        
        editingImage.customScale = percent / 100;
        const totalScale = editingImage.baseScale * editingImage.customScale;
        
        editingImage.set({
            scaleX: totalScale,
            scaleY: totalScale
        });
        canvas.renderAll();
    });

    sliderRotate.addEventListener('input', (e) => {
        if (!editingImage) return;
        const angle = parseInt(e.target.value);
        valRotate.textContent = `${angle}°`;
        
        editingImage.customAngle = angle;
        editingImage.set({ angle: angle });
        canvas.renderAll();
    });
    
    document.getElementById('btn-flip-h').addEventListener('click', () => {
        if (!editingImage) return;
        editingImage.set('flipX', !editingImage.flipX);
        canvas.renderAll();
    });
    
    document.getElementById('btn-flip-v').addEventListener('click', () => {
        if (!editingImage) return;
        editingImage.set('flipY', !editingImage.flipY);
        canvas.renderAll();
    });
    
    document.getElementById('btn-remove-photo').addEventListener('click', () => {
        if (!editingImage) return;
        canvas.remove(editingImage);
        exitEditMode();
    });
    
    const inputCaption = document.getElementById('input-caption');
    inputCaption.addEventListener('input', (e) => {
        if (!editingImage || !editingImage.parentFrame || !editingImage.parentFrame.captionObj) return;
        editingImage.parentFrame.captionObj.set('text', e.target.value);
        
        // Also save to window.savedCaptions so it persists if redrawLayout is called while editing
        if (window.savedCaptions) {
            window.savedCaptions[editingImage.parentFrame.frameIndex] = e.target.value;
        }
        
        canvas.renderAll();
    });
}
