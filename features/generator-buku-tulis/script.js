document.addEventListener('DOMContentLoaded', () => {
    // Input elements
    const inpNama = document.getElementById('inp-nama');
    const inpKelas = document.getElementById('inp-kelas');
    const inpSubject = document.getElementById('inp-subject');
    const inpSekolah = document.getElementById('inp-sekolah');
    
    // Output elements
    const outInnerNama = document.getElementById('out-inner-nama');
    const containerLeft = document.getElementById('page-content-left');
    const containerRight = document.getElementById('page-content-right');
    const inpLineHeight = document.getElementById('inp-line-height');
    const valLineHeight = document.getElementById('val-line-height');
    const inpHoleWidth = document.getElementById('inp-hole-width');
    const inpHoleHeight = document.getElementById('inp-hole-height');
    const inpHoleRadius = document.getElementById('inp-hole-radius');
    const valHoleWidth = document.getElementById('val-hole-width');
    const valHoleHeight = document.getElementById('val-hole-height');
    const valHoleRadius = document.getElementById('val-hole-radius');
    const inpLineColor = document.getElementById('inp-line-color');
    const inpLineOpacity = document.getElementById('inp-line-opacity');
    const valLineOpacity = document.getElementById('val-line-opacity');
    const inpLineThickness = document.getElementById('inp-line-thickness');
    const valLineThickness = document.getElementById('val-line-thickness');
    const inpPaperSize = document.getElementById('inp-paper-size');
    const outNamaLeft = document.getElementById('out-nama-left');
    const outNamaRight = document.getElementById('out-nama-right');

    // Function to draw dynamic lines
    function drawLines() {
        if (!containerLeft || !containerRight) return;
        
        const lineHeight = parseInt(inpLineHeight.value);
        valLineHeight.textContent = `${lineHeight}px`;

        const hw = inpHoleWidth ? inpHoleWidth.value : 18;
        const hh = inpHoleHeight ? inpHoleHeight.value : 75;
        const hr = inpHoleRadius ? inpHoleRadius.value : 50;
        const rawColor = inpLineColor ? inpLineColor.value : '#94a3b8';
        const op = inpLineOpacity ? inpLineOpacity.value : 100;
        const thick = inpLineThickness ? inpLineThickness.value : 1;

        if (valHoleWidth) valHoleWidth.textContent = `${hw}px`;
        if (valHoleHeight) valHoleHeight.textContent = `${hh}%`;
        if (valHoleRadius) valHoleRadius.textContent = `${hr}%`;
        if (valLineOpacity) valLineOpacity.textContent = `${op}%`;
        if (valLineThickness) valLineThickness.textContent = `${thick}px`;
        
        // Convert hex to rgba
        let hex = rawColor.replace('#', '');
        if (hex.length === 3) hex = hex.split('').map(c => c+c).join('');
        const r = parseInt(hex.substring(0, 2), 16) || 148;
        const g = parseInt(hex.substring(2, 4), 16) || 163;
        const b = parseInt(hex.substring(4, 6), 16) || 184;
        const lColor = `rgba(${r}, ${g}, ${b}, ${op / 100})`;
        
        // Calculate how many lines fit
        const containerHeight = containerLeft.clientHeight;
        const lineCount = Math.floor(containerHeight / lineHeight);
        
        const generateRows = () => {
            let html = '';
            for (let i = 0; i < lineCount; i++) {
                html += `
                <div class="flex w-full items-end" style="height: ${lineHeight}px;">
                    <div class="w-10 h-full border-r border-b flex items-center justify-center shrink-0 pr-1" style="border-color: ${lColor}; border-bottom-width: ${thick}px; border-right-width: ${thick}px;">
                        <div class="border ml-1" style="width: ${hw}px; height: ${hh}%; border-radius: ${hr}%; border-color: ${lColor}; border-width: ${thick}px;"></div>
                    </div>
                    <div class="flex-grow border-b h-full" style="border-color: ${lColor}; border-bottom-width: ${thick}px;"></div>
                </div>`;
            }
            return html;
        };
        
        const rowsHtml = generateRows();
        containerLeft.innerHTML = rowsHtml;
        containerRight.innerHTML = rowsHtml;
    }

    const inpTextColor = document.getElementById('inp-text-color');

    // Sync inputs to outputs
    function syncData() {
        if (outInnerNama) outInnerNama.textContent = inpNama.value || '-';
        if (outNamaLeft) {
            outNamaLeft.textContent = inpNama.value || '';
            if (inpTextColor) outNamaLeft.style.color = inpTextColor.value;
        }
        if (outNamaRight) {
            outNamaRight.textContent = inpNama.value || '';
            if (inpTextColor) outNamaRight.style.color = inpTextColor.value;
        }
    }

    // Add event listeners
    if (inpNama) inpNama.addEventListener('input', syncData);
    if (inpTextColor) inpTextColor.addEventListener('input', syncData);

    if (inpLineHeight) {
        inpLineHeight.addEventListener('input', drawLines);
        window.addEventListener('resize', drawLines);
    }
    if (inpLineColor) {
        inpLineColor.addEventListener('input', drawLines);
    }
    if (inpLineOpacity) {
        inpLineOpacity.addEventListener('input', drawLines);
    }
    if (inpLineThickness) {
        inpLineThickness.addEventListener('input', drawLines);
    }
    
    [inpHoleWidth, inpHoleHeight, inpHoleRadius].forEach(input => {
        if(input) input.addEventListener('input', drawLines);
    });

    if (inpPaperSize) {
        inpPaperSize.addEventListener('change', function() {
            const parts = this.value.split('x');
            const w = parseFloat(parts[0]);
            const h = parseFloat(parts[1]);
            const ratio = (w * 2) / h;
            document.getElementById('book-inner').style.aspectRatio = `${ratio} / 1`;
            setTimeout(drawLines, 50);
        });
        // Initial setup
        inpPaperSize.dispatchEvent(new Event('change'));
    }

    const inpImgSize = document.getElementById('inp-img-size');
    const valImgSize = document.getElementById('val-img-size');
    const inpImgOpacity = document.getElementById('inp-img-opacity');
    const valImgOpacity = document.getElementById('val-img-opacity');
    const inpCharacterImage = document.getElementById('inp-character-image');
    const imgLeft = document.getElementById('illustration-img-left');
    const imgRight = document.getElementById('illustration-img-right');

    function updateImageSettings() {
        if (!imgLeft || !imgRight) return;
        
        if (inpImgSize && valImgSize) {
            const size = inpImgSize.value;
            valImgSize.textContent = `${size}px`;
            imgLeft.style.width = `${size}px`;
            imgRight.style.width = `${size}px`;
        }
        
        if (inpImgOpacity && valImgOpacity) {
            const op = inpImgOpacity.value;
            valImgOpacity.textContent = `${op}%`;
            imgLeft.style.opacity = op / 100;
            imgRight.style.opacity = op / 100;
        }
    }

    if (inpImgSize) inpImgSize.addEventListener('input', updateImageSettings);
    if (inpImgOpacity) inpImgOpacity.addEventListener('input', updateImageSettings);

    if (inpCharacterImage) {
        inpCharacterImage.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    imgLeft.src = event.target.result;
                    imgRight.src = event.target.result;
                    imgLeft.classList.remove('hidden');
                    imgRight.classList.remove('hidden');
                    updateImageSettings();
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // Initialize
    syncData();
    updateImageSettings();
    setTimeout(drawLines, 100); // Give time for DOM rendering to measure height

    // Download PDF functionality
    document.getElementById('btn-download-pdf').addEventListener('click', async () => {
        const btn = document.getElementById('btn-download-pdf');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Proses...';
        btn.disabled = true;

        try {
            const { jsPDF } = window.jspdf;
            
            // Get paper size from select or default to A4 (210x297)
            let pdfWidth = 297; // Landscape width A4
            let pdfHeight = 210; // Landscape height A4
            
            if (inpPaperSize) {
                const parts = inpPaperSize.value.split('x');
                const w = parseFloat(parts[0]);
                const h = parseFloat(parts[1]);
                pdfWidth = w * 2; // Two pages side by side
                pdfHeight = h;
            }

            const pdf = new jsPDF({
                orientation: 'landscape',
                unit: 'mm',
                format: [pdfWidth, pdfHeight]
            });

            const element = document.getElementById('book-inner');

            const canvas = await html2canvas(element, { 
                scale: 5, // High resolution
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff'
            });
            const imgData = canvas.toDataURL('image/jpeg', 0.95);
            
            // Add to PDF
            pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`Isi_BukuTulis_${inpNama.value || 'Custom'}.pdf`);

        } catch (error) {
            console.error('Error generating PDF:', error);
            alert('Terjadi kesalahan saat membuat PDF. Silakan coba lagi.');
        } finally {
            btn.innerHTML = originalText;
            btn.disabled = false;
        }
    });

    // Print logic (using html2canvas to ensure perfect 1:1 layout)
    document.getElementById('btn-print').addEventListener('click', async () => {
        const btn = document.getElementById('btn-print');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Memproses...';
        btn.disabled = true;

        const printWindow = window.open('', '_blank');
        printWindow.document.write('<html><head><title>Menyiapkan Cetakan...</title></head><body style="font-family: sans-serif; display:flex; justify-content:center; align-items:center; height:100vh; margin:0;"><h2>Mohon tunggu, menyiapkan dokumen...</h2></body></html>');
        printWindow.document.close();

        try {
            const element = document.getElementById('book-inner');
            const canvas = await html2canvas(element, { 
                scale: 4, 
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff'
            });
            const imgData = canvas.toDataURL('image/jpeg', 1.0);
            
            printWindow.document.head.innerHTML = `
                <title>Print Buku Tulis</title>
                <style>
                    @page { size: landscape; margin: 0; }
                    body { margin: 0; padding: 0; display: flex; justify-content: center; align-items: center; height: 100vh; background-color: white; }
                    img { max-width: 100%; max-height: 100vh; object-fit: contain; }
                </style>
            `;
            printWindow.document.body.innerHTML = `<img src="${imgData}" onload="window.print(); window.close();" />`;
            
        } catch (error) {
            printWindow.close();
            console.error('Error printing:', error);
            alert('Terjadi kesalahan saat memproses cetakan. Silakan coba lagi.');
        } finally {
            btn.innerHTML = originalText;
            btn.disabled = false;
        }
    });

    // Initialize
    syncData();
});
