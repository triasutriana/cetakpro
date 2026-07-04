document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // KONFIGURASI LABEL & STATE
    // ==========================================
    const LABEL_TYPES = {
        '103': {
            name: 'Tom & Jerry 103',
            width: 64, // mm
            height: 32, // mm
            cols: 3,
            rows: 4,
            perSheet: 12,
            gapX: 2, // mm gap horizontal
            gapY: 2, // mm gap vertikal
            paddingTop: 2, // mm margin atas kertas
            paddingLeft: 2, // mm margin kiri kertas
            pageWidth: 204, // mm lebar total kertas fisik T&J 103
            pageHeight: 138 // mm tinggi total kertas fisik T&J 103
        },
        '121': {
            name: 'Tom & Jerry 121',
            width: 75, // mm
            height: 38, // mm
            cols: 2,
            rows: 5,
            perSheet: 10,
            gapX: 2,
            gapY: 2,
            paddingTop: 2,
            paddingLeft: 2,
            pageWidth: 156,
            pageHeight: 204
        }
    };

    let selectedType = '103';
    let excelData = [];
    let fileName = '';

    let typography = {
        fontFamily: "'Inter', sans-serif",
        fontSize: 12, // pt
        isBold: true,
        isItalic: false
    };

    let calibration = {
        marginTop: 0,
        marginLeft: 0
    };

    // ==========================================
    // DOM ELEMENTS
    // ==========================================
    const uploadZone = document.getElementById('upload-zone');
    const fileUpload = document.getElementById('excel-upload');
    const btnDownloadTemplate = document.getElementById('btn-download-template');
    
    const fileInfo = document.getElementById('file-info');
    const elFileName = document.getElementById('file-name');
    const elFileCount = document.getElementById('file-count');
    const btnRemoveFile = document.getElementById('btn-remove-file');

    const labelTypeButtons = document.getElementById('label-type-buttons');
    const selectFont = document.getElementById('select-font');
    const inputFontSize = document.getElementById('input-font-size');
    const btnBold = document.getElementById('btn-bold');
    const btnItalic = document.getElementById('btn-italic');

    const inputMarginTop = document.getElementById('input-margin-top');
    const inputMarginLeft = document.getElementById('input-margin-left');

    const previewBadge = document.getElementById('preview-badge');
    const previewContainer = document.getElementById('preview-sheets-container');
    const printArea = document.getElementById('print-area');
    const btnPrint = document.getElementById('btn-print');
    const appDiv = document.getElementById('app');

    // Modal Elements
    const btnOpenGuide = document.getElementById('btn-open-guide');
    const btnCloseGuide = document.getElementById('btn-close-guide');
    const btnUnderstandGuide = document.getElementById('btn-understand-guide');
    const guideModal = document.getElementById('guide-modal');
    const guideModalContent = document.getElementById('guide-modal-content');

    // ==========================================
    // INITIAL RENDER TYPE BUTTONS
    // ==========================================
    function renderTypeButtons() {
        labelTypeButtons.innerHTML = '';
        for (const [key, config] of Object.entries(LABEL_TYPES)) {
            const btn = document.createElement('button');
            const isSelected = selectedType === key;
            btn.className = `border-2 rounded-xl p-3 text-left transition-all ${isSelected ? 'border-gold-400 bg-gold-50 shadow-sm' : 'border-slate-200 hover:border-slate-300 bg-white'}`;
            btn.innerHTML = `
                <p class="text-sm font-bold ${isSelected ? 'text-navy-900' : 'text-slate-700'}">T&J ${key}</p>
                <p class="text-[10px] text-slate-500 mt-1">${config.width}x${config.height}mm • ${config.perSheet} lbr</p>
            `;
            btn.addEventListener('click', () => {
                selectedType = key;
                renderTypeButtons();
                updatePreview();
            });
            labelTypeButtons.appendChild(btn);
        }
    }
    renderTypeButtons();

    // ==========================================
    // MODAL PANDUAN
    // ==========================================
    function openGuide() {
        if (!guideModal) return;
        guideModal.classList.remove('hidden');
        setTimeout(() => {
            guideModalContent.classList.remove('scale-95', 'opacity-0');
            guideModalContent.classList.add('scale-100', 'opacity-100');
        }, 10);
    }

    function closeGuide() {
        if (!guideModal) return;
        guideModalContent.classList.remove('scale-100', 'opacity-100');
        guideModalContent.classList.add('scale-95', 'opacity-0');
        setTimeout(() => {
            guideModal.classList.add('hidden');
        }, 200);
    }

    if (btnOpenGuide) btnOpenGuide.addEventListener('click', openGuide);
    if (btnCloseGuide) btnCloseGuide.addEventListener('click', closeGuide);
    if (btnUnderstandGuide) btnUnderstandGuide.addEventListener('click', closeGuide);

    // ==========================================
    // UPLOAD & PARSING
    // ==========================================
    btnDownloadTemplate.addEventListener('click', (e) => {
        e.preventDefault();
        const csvContent = "Nama,Alamat/Keterangan\nBudi Santoso,Di Tempat\nKeluarga Bpk. Andi,Jln. Merdeka No. 12\nSiti Aminah,Di Tempat\nAhmad Maulana,Gedung Serbaguna";
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', 'Template_Daftar_Tamu_CetakPro.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });

    function handleFileUpload(file) {
        if (!file) return;
        fileName = file.name;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                // SheetJS is available globally as XLSX
                const workbook = XLSX.read(data, { type: 'array' });
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];
                
                const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
                
                let parsedData = [];
                for (let i = 0; i < jsonData.length; i++) {
                    const row = jsonData[i];
                    if (!row || row.length === 0) continue;
                    
                    const nama = row[0] ? String(row[0]).trim() : '';
                    const alamat = row[1] ? String(row[1]).trim() : '';
                    
                    if (nama.toLowerCase() === 'nama' || (nama === '' && alamat === '')) continue;
                    
                    parsedData.push({ nama, alamat });
                }
                
                excelData = parsedData;
                updateFileInfo();
                updatePreview();
            } catch (error) {
                console.error("Gagal membaca Excel:", error);
                alert("Format file tidak didukung atau file rusak.");
            }
        };
        reader.readAsArrayBuffer(file);
    }

    fileUpload.addEventListener('change', (e) => {
        handleFileUpload(e.target.files[0]);
        e.target.value = '';
    });

    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.classList.add('border-blue-400', 'bg-blue-50');
    });
    uploadZone.addEventListener('dragleave', (e) => {
        uploadZone.classList.remove('border-blue-400', 'bg-blue-50');
    });
    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('border-blue-400', 'bg-blue-50');
        handleFileUpload(e.dataTransfer.files[0]);
    });

    btnRemoveFile.addEventListener('click', () => {
        excelData = [];
        fileName = '';
        fileUpload.value = '';
        updateFileInfo();
        updatePreview();
    });

    function updateFileInfo() {
        if (excelData.length > 0) {
            uploadZone.classList.add('hidden');
            fileInfo.classList.remove('hidden');
            elFileName.textContent = fileName;
            elFileCount.textContent = `${excelData.length} Data Tamu Ditemukan`;
        } else {
            uploadZone.classList.remove('hidden');
            fileInfo.classList.add('hidden');
        }
    }

    // ==========================================
    // EVENT LISTENERS TIPOGRAFI & KALIBRASI
    // ==========================================
    selectFont.addEventListener('change', (e) => { typography.fontFamily = e.target.value; updatePreview(); });
    inputFontSize.addEventListener('input', (e) => { typography.fontSize = parseInt(e.target.value) || 12; updatePreview(); });
    
    function updateTypoButtons() {
        btnBold.className = `w-9 h-9 rounded-lg border font-serif font-bold transition-colors ${typography.isBold ? 'bg-navy-800 border-navy-800 text-white' : 'bg-white text-slate-600'}`;
        btnItalic.className = `w-9 h-9 rounded-lg border font-serif italic transition-colors ${typography.isItalic ? 'bg-navy-800 border-navy-800 text-white' : 'bg-white text-slate-600'}`;
    }
    
    btnBold.addEventListener('click', () => { typography.isBold = !typography.isBold; updateTypoButtons(); updatePreview(); });
    btnItalic.addEventListener('click', () => { typography.isItalic = !typography.isItalic; updateTypoButtons(); updatePreview(); });

    inputMarginTop.addEventListener('input', (e) => { calibration.marginTop = parseInt(e.target.value) || 0; updatePreview(); });
    inputMarginLeft.addEventListener('input', (e) => { calibration.marginLeft = parseInt(e.target.value) || 0; updatePreview(); });

    // ==========================================
    // LOGIKA PREVIEW & HALAMAN
    // ==========================================
    function getPreviewData() {
        if (excelData.length > 0) return excelData;
        
        const dummy = [];
        const count = LABEL_TYPES[selectedType].perSheet;
        for(let i = 0; i < count; i++) {
            dummy.push({ nama: 'Nama Tamu Undangan', alamat: 'Di Tempat' });
        }
        return dummy;
    }

    function chunkData(data, size) {
        const result = [];
        for (let i = 0; i < data.length; i += size) {
            result.push(data.slice(i, i + size));
        }
        return result;
    }

    function updatePreview() {
        const lbl = LABEL_TYPES[selectedType];
        const data = getPreviewData();
        const sheets = chunkData(data, lbl.perSheet);

        previewBadge.textContent = `Live Preview: T&J ${selectedType} • Menampilkan ${sheets.length} Lembar`;

        const gridStyle = `display: grid; grid-template-columns: repeat(${lbl.cols}, ${lbl.width}mm); grid-auto-rows: ${lbl.height}mm; column-gap: ${lbl.gapX}mm; row-gap: ${lbl.gapY}mm;`;
        const sheetStyle = `padding-top: ${lbl.paddingTop + calibration.marginTop}mm; padding-left: ${lbl.paddingLeft + calibration.marginLeft}mm; width: ${lbl.pageWidth}mm; height: ${lbl.pageHeight}mm; box-sizing: border-box; overflow: hidden;`;
        
        // CSS JS classes
        const textFontWeight = typography.isBold ? 'font-weight: bold;' : 'font-weight: normal;';
        const textFontStyle = typography.isItalic ? 'font-style: italic;' : 'font-style: normal;';
        const textStyle = `font-family: ${typography.fontFamily}; font-size: ${typography.fontSize}pt;`;

        previewContainer.innerHTML = '';
        let printHTML = '';

        sheets.forEach(sheet => {
            // -- Preview View --
            const sheetDiv = document.createElement('div');
            sheetDiv.className = 'bg-white shadow-[0_0_20px_rgba(0,0,0,0.05)] border border-slate-200 transition-all origin-top scale-90 sm:scale-100';
            
            const gridDiv = document.createElement('div');
            gridDiv.style.cssText = gridStyle + sheetStyle;
            gridDiv.className = 'preview-grid relative';

            // -- Print View --
            let printSheetHTML = `<div class="print-sheet" style="${sheetStyle}"><div class="print-grid" style="${gridStyle}">`;

            sheet.forEach(item => {
                // Item Preview
                const itemDiv = document.createElement('div');
                itemDiv.className = 'flex flex-col items-center justify-center text-center px-1 py-1 border border-slate-200 border-dashed overflow-hidden';
                let alamatHtml = '';
                if (item.alamat) {
                    let textAlamat = item.alamat;
                    let prefixDi = false;
                    
                    if (textAlamat.toLowerCase().startsWith('di ')) {
                        prefixDi = true;
                        textAlamat = textAlamat.substring(3).trim();
                    } else if (textAlamat.toLowerCase() === 'di') {
                        prefixDi = true;
                        textAlamat = '';
                    }

                    if (prefixDi) {
                        alamatHtml = `
                            <div style="font-size: 0.85em; margin-top: 2px; line-height: 1.2;">Di</div>
                            ${textAlamat ? `<div style="font-size: 0.85em; line-height: 1.2; margin-top: 1px;">${textAlamat}</div>` : ''}
                        `;
                    } else {
                        alamatHtml = `<div class="mt-1" style="font-size: 0.85em; line-height: 1.2;">${textAlamat}</div>`;
                    }
                }

                itemDiv.style.cssText = textStyle;
                itemDiv.innerHTML = `
                    <div style="${textFontWeight} ${textFontStyle} line-height: 1.2;">${item.nama}</div>
                    ${alamatHtml}
                `;
                gridDiv.appendChild(itemDiv);

                // Item Print
                printSheetHTML += `
                    <div class="label-box" style="${textStyle}">
                        <div style="${textFontWeight} ${textFontStyle} line-height: 1.2;">${item.nama}</div>
                        ${alamatHtml}
                    </div>
                `;
            });

            printSheetHTML += `</div></div>`;
            printHTML += printSheetHTML;

            sheetDiv.appendChild(gridDiv);
            previewContainer.appendChild(sheetDiv);
        });

        printArea.innerHTML = printHTML;
    }

    // ==========================================
    // CETAK & EXPORT
    // ==========================================
    const btnPdf = document.getElementById('btn-pdf');
    const btnJpg = document.getElementById('btn-jpg');

    function setupPrintArea() {
        if (!printArea.innerHTML.trim()) {
            alert("Tidak ada data untuk dicetak!");
            return false;
        }

        let style = document.getElementById('print-page-style');
        if (!style) {
            style = document.createElement('style');
            style.id = 'print-page-style';
            document.head.appendChild(style);
        }
        
        style.innerHTML = `@media print { 
            @page { margin: 0; } 
            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } 
        }`;
        
        document.body.appendChild(printArea);
        printArea.classList.remove('hidden');
        appDiv.style.display = 'none';
        return true;
    }

    function teardownPrintArea() {
        appDiv.style.display = '';
        printArea.classList.add('hidden');
    }

    btnPrint.addEventListener('click', () => {
        if (!setupPrintArea()) return;
        
        setTimeout(() => {
            window.print();
            teardownPrintArea();
        }, 300);
    });

    async function handleExport(type) {
        if (!setupPrintArea()) return;
        
        const originalBtnText = type === 'pdf' ? btnPdf.innerHTML : btnJpg.innerHTML;
        if (type === 'pdf') btnPdf.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Proses...';
        if (type === 'jpg') btnJpg.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Proses...';
        
        try {
            await new Promise(r => setTimeout(r, 100)); // wait for DOM
            
            const sheets = printArea.querySelectorAll('.print-sheet');
            if (sheets.length === 0) throw new Error("No sheets found");
            
            if (type === 'jpg') {
                if (sheets.length > 1) {
                    alert("Catatan: Format JPG hanya akan mengunduh lembar pertama. Gunakan PDF untuk menyimpan semua lembar sekaligus.");
                }
                
                const canvas = await html2canvas(sheets[0], {
                    scale: 3,
                    useCORS: true,
                    backgroundColor: '#ffffff'
                });
                
                const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
                const link = document.createElement('a');
                link.download = 'CetakPro_Label_Undangan.jpg';
                link.href = dataUrl;
                link.click();
            } else if (type === 'pdf') {
                const { jsPDF } = window.jspdf;
                const lbl = LABEL_TYPES[selectedType];
                
                const doc = new jsPDF({
                    orientation: lbl.pageWidth > lbl.pageHeight ? 'landscape' : 'portrait',
                    unit: 'mm',
                    format: [lbl.pageWidth, lbl.pageHeight]
                });
                
                for (let i = 0; i < sheets.length; i++) {
                    const canvas = await html2canvas(sheets[i], {
                        scale: 3,
                        useCORS: true,
                        backgroundColor: '#ffffff'
                    });
                    
                    const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
                    
                    if (i > 0) doc.addPage();
                    doc.addImage(dataUrl, 'JPEG', 0, 0, lbl.pageWidth, lbl.pageHeight);
                }
                
                doc.save('CetakPro_Label_Undangan.pdf');
            }
        } catch (error) {
            console.error("Export failed:", error);
            alert("Terjadi kesalahan saat mengekspor label.");
        } finally {
            teardownPrintArea();
            if (type === 'pdf') btnPdf.innerHTML = originalBtnText;
            if (type === 'jpg') btnJpg.innerHTML = originalBtnText;
        }
    }

    if (btnPdf) btnPdf.addEventListener('click', () => handleExport('pdf'));
    if (btnJpg) btnJpg.addEventListener('click', () => handleExport('jpg'));

    // Initial render
    updatePreview();
});
