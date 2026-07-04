// canvas-editor.js - Handles object selection and property editing

document.addEventListener('DOMContentLoaded', () => {
    initCanvasEditor();
});

let activeObject = null;

function initCanvasEditor() {
    // We assume `canvas` is already initialized globally in app.js
    if (!window.canvas) {
        setTimeout(initCanvasEditor, 100);
        return;
    }

    const c = window.canvas;

    c.on('selection:created', handleSelection);
    c.on('selection:updated', handleSelection);
    c.on('selection:cleared', clearSelection);

    // Bind UI inputs
    document.getElementById('prop-text-value').addEventListener('input', (e) => updateTextProp('text', e.target.value));
    document.getElementById('prop-font-family').addEventListener('change', (e) => updateTextProp('fontFamily', e.target.value));
    document.getElementById('prop-font-size').addEventListener('input', (e) => updateTextProp('fontSize', parseInt(e.target.value) || 12));
    
    document.getElementById('prop-fill').addEventListener('input', (e) => {
        updateTextProp('fill', e.target.value);
        document.getElementById('prop-fill-hex').textContent = e.target.value;
    });

    document.getElementById('btn-bold').addEventListener('click', () => toggleTextProp('fontWeight', 'normal', 'bold'));
    document.getElementById('btn-italic').addEventListener('click', () => toggleTextProp('fontStyle', 'normal', 'italic'));

    // Object actions
    document.getElementById('btn-delete').addEventListener('click', deleteSelected);
    document.getElementById('btn-layer-up').addEventListener('click', bringForward);
    document.getElementById('btn-layer-down').addEventListener('click', sendBackward);
    document.getElementById('btn-clone').addEventListener('click', cloneSelected);

    // Add text button
    document.getElementById('btn-add-text').addEventListener('click', () => {
        const text = new fabric.IText('Teks Baru', {
            left: 400, top: 150, originX: 'center', originY: 'center',
            fontFamily: 'Inter', fontSize: 24, fill: '#000000'
        });
        c.add(text);
        c.setActiveObject(text);
    });

    // Add Logo button
    document.getElementById('btn-add-logo').addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (f) => {
                    fabric.Image.fromURL(f.target.result, (img) => {
                        img.set({ left: 400, top: 150, originX: 'center', originY: 'center' });
                        img.scaleToWidth(150);
                        c.add(img);
                        c.setActiveObject(img);
                    });
                };
                reader.readAsDataURL(file);
            }
        };
        input.click();
    });
}

function handleSelection(e) {
    activeObject = e.selected[0];
    document.getElementById('no-selection-msg').classList.add('hidden');
    document.getElementById('obj-actions').style.display = 'flex';

    if (activeObject.type === 'i-text' || activeObject.type === 'text') {
        document.getElementById('text-props').classList.remove('hidden');
        document.getElementById('text-props').classList.add('flex');
        
        // Populate current values
        document.getElementById('prop-text-value').value = activeObject.text;
        document.getElementById('prop-font-family').value = activeObject.fontFamily || 'Inter';
        document.getElementById('prop-font-size').value = activeObject.fontSize;
        
        const fill = activeObject.fill || '#000000';
        document.getElementById('prop-fill').value = fill;
        document.getElementById('prop-fill-hex').textContent = fill;

        updateToggleButtonState('btn-bold', activeObject.fontWeight === 'bold');
        updateToggleButtonState('btn-italic', activeObject.fontStyle === 'italic');
    } else {
        document.getElementById('text-props').classList.add('hidden');
        document.getElementById('text-props').classList.remove('flex');
    }
}

function clearSelection() {
    activeObject = null;
    document.getElementById('no-selection-msg').classList.remove('hidden');
    document.getElementById('text-props').classList.add('hidden');
    document.getElementById('text-props').classList.remove('flex');
    document.getElementById('obj-actions').style.display = 'none';
}

function updateTextProp(key, value) {
    if (!activeObject) return;
    activeObject.set(key, value);
    window.canvas.renderAll();
}

function toggleTextProp(key, val1, val2) {
    if (!activeObject) return;
    const current = activeObject.get(key);
    const newVal = current === val2 ? val1 : val2;
    activeObject.set(key, newVal);
    window.canvas.renderAll();
    handleSelection({ selected: [activeObject] }); // refresh UI
}

function updateToggleButtonState(id, isActive) {
    const btn = document.getElementById(id);
    if (isActive) {
        btn.classList.add('bg-slate-200');
        btn.classList.remove('bg-white');
    } else {
        btn.classList.add('bg-white');
        btn.classList.remove('bg-slate-200');
    }
}

function deleteSelected() {
    if (activeObject) {
        if (activeObject.isPhotoFrame && activeObject.frameId && window.removePlacedImage) {
            window.removePlacedImage(activeObject.frameId);
            window.canvas.discardActiveObject();
            return;
        }
        window.canvas.remove(activeObject);
        window.canvas.discardActiveObject();
    }
}

function bringForward() {
    if (activeObject) {
        window.canvas.bringForward(activeObject);
    }
}

function sendBackward() {
    if (activeObject) {
        window.canvas.sendBackwards(activeObject);
    }
}

function cloneSelected() {
    if (!activeObject) return;
    activeObject.clone((cloned) => {
        window.canvas.discardActiveObject();
        cloned.set({
            left: cloned.left + 20,
            top: cloned.top + 20,
            evented: true
        });
        if (cloned.type === 'activeSelection') {
            cloned.canvas = window.canvas;
            cloned.forEachObject((obj) => window.canvas.add(obj));
            cloned.setCoords();
        } else {
            window.canvas.add(cloned);
        }
        window.canvas.setActiveObject(cloned);
        window.canvas.requestRenderAll();
    });
}
