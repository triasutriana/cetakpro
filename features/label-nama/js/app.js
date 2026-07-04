// app.js - UI Interactions for Label Nama

window.labelDataList = [
    { id: 1, nama: '', kelas: '', pelajaran: '' }
];

window.labelStyle = {
    themeBg: '#dbeafe',
    themeBorder: '#60a5fa',
    characterImg: null,
    customBgImg: null,
    hideText: false,
    bgFitMode: 'cover',
    bgZoom: 1,
    bgOffsetX: 0,
    bgOffsetY: 0
};

document.addEventListener('DOMContentLoaded', () => {
    initInputs();
    initThemeSelection();
    initCharUpload();
    
    document.getElementById('btn-generate').addEventListener('click', () => {
        if(window.generateLabels) window.generateLabels();
    });
    
    // Gap setting
    const gapInput = document.getElementById('gap-input');
    const gapDisplay = document.getElementById('gap-display');
    if (gapInput && gapDisplay) {
        gapInput.addEventListener('input', (e) => {
            gapDisplay.textContent = e.target.value + ' mm';
            if (window.calculateEstimates) window.calculateEstimates();
            if (window.generateLabels) window.generateLabels();
        });
    }
    
    // Hide text setting
    const hideTextCb = document.getElementById('hide-text-cb');
    if (hideTextCb) {
        hideTextCb.addEventListener('change', (e) => {
            window.labelStyle.hideText = e.target.checked;
            if (window.generateLabels) window.generateLabels();
        });
    }
});

function renderDataList() {
    const container = document.getElementById('data-list-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    window.labelDataList.forEach((data, index) => {
        const item = document.createElement('div');
        item.className = 'bg-white border border-slate-200 rounded-lg p-2.5 relative group shadow-sm';
        
        let removeBtn = '';
        if (window.labelDataList.length > 1) {
            removeBtn = `<button class="btn-remove-data absolute -top-2 -right-2 w-5 h-5 bg-white border border-slate-200 text-red-500 rounded-full flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-red-50" title="Hapus"><i class="fa-solid fa-xmark text-[10px]"></i></button>`;
        }

        item.innerHTML = `
            ${removeBtn}
            <div class="flex flex-col gap-1.5">
                <input type="text" data-id="${data.id}" data-field="nama" placeholder="Nama..." value="${data.nama}" class="data-input w-full text-xs border border-slate-200 rounded px-2 py-1.5 focus:border-rose-500 outline-none">
                <div class="grid grid-cols-2 gap-1.5">
                    <input type="text" data-id="${data.id}" data-field="kelas" placeholder="Kelas" value="${data.kelas}" class="data-input w-full text-xs border border-slate-200 rounded px-2 py-1.5 focus:border-rose-500 outline-none col-span-1">
                    <input type="text" data-id="${data.id}" data-field="pelajaran" placeholder="Mapel" value="${data.pelajaran}" class="data-input w-full text-xs border border-slate-200 rounded px-2 py-1.5 focus:border-rose-500 outline-none col-span-1">
                </div>
            </div>
        `;
        container.appendChild(item);
    });

    // Attach listeners
    const inputs = container.querySelectorAll('.data-input');
    inputs.forEach(input => {
        input.addEventListener('input', (e) => {
            const id = parseInt(e.target.getAttribute('data-id'));
            const field = e.target.getAttribute('data-field');
            const item = window.labelDataList.find(d => d.id === id);
            if (item) {
                item[field] = e.target.value;
                if(window.generateLabels) window.generateLabels();
            }
        });
    });

    const removeBtns = container.querySelectorAll('.btn-remove-data');
    removeBtns.forEach((btn, index) => {
        btn.addEventListener('click', () => {
            window.labelDataList.splice(index, 1);
            renderDataList();
            if(window.generateLabels) window.generateLabels();
        });
    });
}

function initInputs() {
    renderDataList();
    
    const btnAdd = document.getElementById('btn-add-data');
    if (btnAdd) {
        btnAdd.addEventListener('click', () => {
            const nextId = window.labelDataList.length > 0 ? Math.max(...window.labelDataList.map(d => d.id)) + 1 : 1;
            window.labelDataList.push({ id: nextId, nama: '', kelas: '', pelajaran: '' });
            renderDataList();
            
            // scroll to bottom
            setTimeout(() => {
                const container = document.getElementById('data-list-container');
                container.scrollTop = container.scrollHeight;
            }, 10);
            
            if(window.generateLabels) window.generateLabels();
        });
    }
}

function initThemeSelection() {
    const btns = document.querySelectorAll('.theme-btn');
    if(btns.length > 0) btns[0].classList.add('active'); // default
    
    const colorBg = document.getElementById('custom-color-bg');
    const colorBorder = document.getElementById('custom-color-border');
    
    btns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            btns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            window.labelStyle.themeBg = btn.getAttribute('data-color');
            window.labelStyle.themeBorder = btn.getAttribute('data-border');
            
            // Sync color pickers to match the button visually
            if (colorBg) colorBg.value = window.labelStyle.themeBg;
            if (colorBorder) colorBorder.value = window.labelStyle.themeBorder;
            
            if(window.generateLabels) window.generateLabels();
        });
    });
    
    // Custom color pickers
    if (colorBg) {
        colorBg.addEventListener('input', (e) => {
            btns.forEach(b => b.classList.remove('active')); // deselect buttons
            window.labelStyle.themeBg = e.target.value;
            if(window.generateLabels) window.generateLabels();
        });
    }
    
    if (colorBorder) {
        colorBorder.addEventListener('input', (e) => {
            btns.forEach(b => b.classList.remove('active')); // deselect buttons
            window.labelStyle.themeBorder = e.target.value;
            if(window.generateLabels) window.generateLabels();
        });
    }
    
    // Custom Background Upload
    const btnUploadBg = document.getElementById('btn-upload-bg');
    const fileInputBg = document.getElementById('file-upload-bg');
    const previewContainerBg = document.getElementById('bg-preview-container');
    const previewImgBg = document.getElementById('bg-preview');
    const btnRemoveBg = document.getElementById('btn-remove-bg');
    
    if (btnUploadBg) {
        btnUploadBg.addEventListener('click', () => fileInputBg.click());
        
        fileInputBg.addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                const reader = new FileReader();
                reader.onload = (ev) => {
                    window.labelStyle.customBgImg = ev.target.result;
                    previewImgBg.src = ev.target.result;
                    previewContainerBg.classList.remove('hidden');
                    
                    const bgOpts = document.getElementById('bg-options');
                    bgOpts.classList.remove('hidden');
                    bgOpts.classList.add('flex');
                    
                    if(window.generateLabels) window.generateLabels();
                };
                reader.readAsDataURL(e.target.files[0]);
            }
        });
        
        btnRemoveBg.addEventListener('click', (e) => {
            e.stopPropagation();
            window.labelStyle.customBgImg = null;
            fileInputBg.value = '';
            previewContainerBg.classList.add('hidden');
            
            const bgOpts = document.getElementById('bg-options');
            bgOpts.classList.add('hidden');
            bgOpts.classList.remove('flex');
            
            // Reset states
            window.labelStyle.bgFitMode = 'cover';
            window.labelStyle.bgZoom = 1;
            window.labelStyle.bgOffsetX = 0;
            window.labelStyle.bgOffsetY = 0;
            
            const bgFitMode = document.getElementById('bg-fit-mode');
            
            if(bgFitMode) bgFitMode.value = 'cover';
            
            if(window.generateLabels) window.generateLabels();
        });
        
        // Listen to background edit controls
        const bgFitMode = document.getElementById('bg-fit-mode');
        const btnResetBgPos = document.getElementById('btn-reset-bg-pos');
        
        if (bgFitMode) {
            bgFitMode.addEventListener('change', (e) => {
                window.labelStyle.bgFitMode = e.target.value;
                if(window.generateLabels) window.generateLabels();
            });
        }
        
        if (btnResetBgPos) {
            btnResetBgPos.addEventListener('click', () => {
                window.labelStyle.bgZoom = 1;
                window.labelStyle.bgOffsetX = 0;
                window.labelStyle.bgOffsetY = 0;
                
                if(window.generateLabels) window.generateLabels();
            });
        }
    }
}

function initCharUpload() {
    const btnUpload = document.getElementById('btn-upload-char');
    const fileInput = document.getElementById('file-upload');
    const prompt = document.getElementById('char-upload-prompt');
    const previewContainer = document.getElementById('char-preview-container');
    const previewImg = document.getElementById('char-preview');
    const btnRemove = document.getElementById('btn-remove-char');

    btnUpload.addEventListener('click', (e) => {
        if(e.target === btnRemove || e.target.closest('#btn-remove-char')) return;
        fileInput.click();
    });

    fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                const dataUrl = ev.target.result;
                window.labelStyle.characterImg = dataUrl;
                
                previewImg.src = dataUrl;
                prompt.classList.add('hidden');
                previewContainer.classList.remove('hidden');
                previewContainer.classList.add('flex');
                
                if(window.generateLabels) window.generateLabels();
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    });

    btnRemove.addEventListener('click', (e) => {
        e.stopPropagation();
        window.labelStyle.characterImg = null;
        fileInput.value = '';
        
        previewContainer.classList.add('hidden');
        previewContainer.classList.remove('flex');
        prompt.classList.remove('hidden');
        
        if(window.generateLabels) window.generateLabels();
    });
}
