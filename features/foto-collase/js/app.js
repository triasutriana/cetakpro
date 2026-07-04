// app.js - General UI interactions and initialization

// app.js - General UI interactions and initialization

document.addEventListener('DOMContentLoaded', () => {
    initZoomControls();
});

function initZoomControls() {
    const container = document.getElementById('canvas-container');
    const scrollContainer = document.getElementById('scroll-container');
    let scale = 1;

    document.getElementById('btn-zoom-in')?.addEventListener('click', () => {
        scale += 0.1;
        updateZoom();
    });

    document.getElementById('btn-zoom-out')?.addEventListener('click', () => {
        scale = Math.max(0.1, scale - 0.1);
        updateZoom();
    });

    document.getElementById('btn-fit-screen')?.addEventListener('click', () => {
        if (!window.canvasObj) return;
        const cw = window.canvasObj.width;
        const ch = window.canvasObj.height;
        const sw = scrollContainer.clientWidth - 40;
        const sh = scrollContainer.clientHeight - 40;
        
        const scaleX = sw / cw;
        const scaleY = sh / ch;
        scale = Math.min(scaleX, scaleY, 1);
        updateZoom();
    });

    function updateZoom() {
        container.style.transform = `scale(${scale})`;
    }
}
