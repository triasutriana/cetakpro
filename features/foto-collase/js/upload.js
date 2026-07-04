// upload.js - Handles photo uploads, drag & drop, and gallery

window.uploadedImages = []; // Array of Data URLs

document.addEventListener('DOMContentLoaded', () => {
    initUploadControls();
});

function initUploadControls() {
    const btnUpload = document.getElementById('btn-upload-trigger');
    const fileInput = document.getElementById('file-upload');
    const panelUpload = document.getElementById('panel-upload');
    
    btnUpload.addEventListener('click', () => {
        fileInput.click();
    });

    fileInput.addEventListener('change', handleFiles);

    panelUpload.addEventListener('dragover', (e) => {
        e.preventDefault();
        btnUpload.classList.add('dropzone-active');
    });

    panelUpload.addEventListener('dragleave', (e) => {
        e.preventDefault();
        btnUpload.classList.remove('dropzone-active');
    });

    panelUpload.addEventListener('drop', (e) => {
        e.preventDefault();
        btnUpload.classList.remove('dropzone-active');
        if (e.dataTransfer.files) {
            processFiles(e.dataTransfer.files);
        }
    });
}

function handleFiles(e) {
    if (e.target.files) {
        processFiles(e.target.files);
    }
}

function processFiles(files) {
    const gallery = document.getElementById('uploaded-images');
    const validFiles = Array.from(files).filter(f => f.type.match('image.*'));
    let loadedCount = 0;
    
    validFiles.forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const dataUrl = e.target.result;
            window.uploadedImages.push(dataUrl);
            
            const thumbDiv = document.createElement('div');
            thumbDiv.className = 'aspect-square rounded-lg overflow-hidden border border-slate-200 bg-white img-thumb relative group shadow-sm';
            
            const img = document.createElement('img');
            img.src = dataUrl;
            img.className = 'w-full h-full object-cover';
            img.draggable = true;
            
            img.addEventListener('dragstart', (e) => {
                const index = window.uploadedImages.indexOf(dataUrl);
                e.dataTransfer.setData('text/plain', index.toString());
            });

            const btnDelete = document.createElement('button');
            btnDelete.className = 'absolute top-1 right-1 bg-rose-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm';
            btnDelete.innerHTML = '<i class="fa-solid fa-xmark text-xs"></i>';
            btnDelete.onclick = (e) => {
                e.stopPropagation();
                thumbDiv.remove();
                window.uploadedImages = window.uploadedImages.filter(src => src !== dataUrl);
                document.getElementById('upload-count').textContent = `${window.uploadedImages.length} foto`;
            };

            thumbDiv.appendChild(img);
            thumbDiv.appendChild(btnDelete);
            gallery.appendChild(thumbDiv);

            loadedCount++;
            document.getElementById('upload-count').textContent = `${window.uploadedImages.length} foto`;
            
            if (loadedCount === validFiles.length) {
                // Auto Fill automatically upon upload completion
                if(window.autoFillTemplate && window.activeFrames && window.activeFrames.length > 0) {
                    window.autoFillTemplate(window.uploadedImages);
                }
            }
        };
        reader.readAsDataURL(file);
    });
}
