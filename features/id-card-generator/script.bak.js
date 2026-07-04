const { useState, useEffect, useRef } = React;

function App() {
    const [step, setStep] = useState(1);
    const [bgImage, setBgImage] = useState(null);
    const [canvas, setCanvas] = useState(null);
    const [excelData, setExcelData] = useState([]);
    const [excelColumns, setExcelColumns] = useState([]);
    const [zipImages, setZipImages] = useState({});
    const [zipFilesCount, setZipFilesCount] = useState(0);
    const [generatedImages, setGeneratedImages] = useState([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [progress, setProgress] = useState(0);
    const [activeObject, setActiveObject] = useState(null);

    const canvasContainerRef = useRef(null);

    // --- STEP 1: Upload Background ---
    const handleBgUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            setBgImage(ev.target.result);
            setStep(2);
        };
        reader.readAsDataURL(file);
    };

    // --- STEP 2: Init Canvas ---
    useEffect(() => {
        if (step === 2 && bgImage && !canvas && canvasContainerRef.current) {
            const img = new Image();
            img.onload = () => {
                const containerWidth = canvasContainerRef.current.offsetWidth;
                const scale = Math.min(1, containerWidth / img.width);
                
                const fabricCanvas = new fabric.Canvas('id-canvas', {
                    width: img.width * scale,
                    height: img.height * scale,
                });

                const fabricBg = new fabric.Image(img);
                fabricBg.scale(scale);
                fabricCanvas.setBackgroundImage(fabricBg, fabricCanvas.renderAll.bind(fabricCanvas));
                
                // Keep track of scale for export
                fabricCanvas.originalScale = scale;
                fabricCanvas.originalW = img.width;
                fabricCanvas.originalH = img.height;

                fabricCanvas.on('selection:created', (e) => setActiveObject(e.selected[0]));
                fabricCanvas.on('selection:updated', (e) => setActiveObject(e.selected[0]));
                fabricCanvas.on('selection:cleared', () => setActiveObject(null));

                setCanvas(fabricCanvas);
            };
            img.src = bgImage;
        }
    }, [step, bgImage, canvas]);

    const addText = (text) => {
        if (!canvas) return;
        const scale = canvas.originalScale || 1;
        const textObj = new fabric.IText(text, {
            left: 50, top: 50, fontSize: 30 * scale, fill: '#000000', fontFamily: 'Arial'
        });
        canvas.add(textObj);
        canvas.setActiveObject(textObj);
    };

    const addPlaceholder = (type, label, color) => {
        if (!canvas) return;
        const scale = canvas.originalScale || 1;
        
        const rect = new fabric.Rect({
            width: 100 * scale, height: 100 * scale,
            fill: color, opacity: 0.7,
            stroke: '#333', strokeDashArray: [5, 5],
            originX: 'center', originY: 'center'
        });
        
        const text = new fabric.Text(label, {
            fontSize: 16 * scale, fill: '#333',
            originX: 'center', originY: 'center'
        });

        const group = new fabric.Group([rect, text], {
            left: 50, top: 50,
            placeholderType: type // custom property
        });

        canvas.add(group);
        canvas.setActiveObject(group);
    };

    const deleteActiveObj = () => {
        if (!canvas || !activeObject) return;
        canvas.remove(activeObject);
        canvas.discardActiveObject();
    };

    // --- STEP 3: Upload Excel ---
    const handleExcelUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            const data = new Uint8Array(ev.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
            const jsonData = XLSX.utils.sheet_to_json(firstSheet);
            if (jsonData.length > 0) {
                setExcelData(jsonData);
                setExcelColumns(Object.keys(jsonData[0]));
            }
        };
        reader.readAsArrayBuffer(file);
    };

    // --- STEP 4: Upload ZIP (Photos) ---
    const handleZipUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        try {
            const zip = await JSZip.loadAsync(file);
            const imagesMap = {};
            let count = 0;
            
            for (const filename of Object.keys(zip.files)) {
                if (!zip.files[filename].dir && filename.match(/\.(jpg|jpeg|png)$/i)) {
                    // Extract base name without path
                    const baseName = filename.split('/').pop();
                    const base64 = await zip.files[filename].async("base64");
                    const ext = filename.split('.').pop().toLowerCase();
                    const mime = ext === 'png' ? 'image/png' : 'image/jpeg';
                    imagesMap[baseName] = `data:${mime};base64,${base64}`;
                    count++;
                }
            }
            setZipImages(imagesMap);
            setZipFilesCount(count);
        } catch (error) {
            alert("Gagal membaca file ZIP. Pastikan file valid.");
        }
    };

    // --- GENERATOR LOGIC ---
    const loadFabricImage = (url) => {
        return new Promise(resolve => {
            fabric.Image.fromURL(url, img => resolve(img));
        });
    };

    const generateQR = (text) => {
        return new Promise(resolve => {
            const div = document.createElement('div');
            new QRCode(div, {text: String(text), width: 256, height: 256, correctLevel : QRCode.CorrectLevel.H});
            setTimeout(() => {
                const canvasEl = div.querySelector('canvas');
                if(canvasEl) resolve(canvasEl.toDataURL('image/png'));
                else resolve(null);
            }, 100);
        });
    };

    const handleGenerate = async () => {
        if (excelData.length === 0) {
            alert("Harap upload data Excel terlebih dahulu.");
            return;
        }
        
        setIsGenerating(true);
        setStep(5);
        const results = [];
        const max = Math.min(excelData.length, 50); // limit 50 as requested
        
        // Temporarily reset canvas scale to original for high-res export
        const scale = canvas.originalScale || 1;
        const originalW = canvas.originalW;
        const originalH = canvas.originalH;
        
        const originalJson = canvas.toJSON(['placeholderType']);
        
        // We use an offscreen static canvas for rendering
        const tempCanvas = new fabric.StaticCanvas(null, {width: originalW, height: originalH});
        
        // Load bg
        const bgImgObj = await loadFabricImage(bgImage);
        tempCanvas.setBackgroundImage(bgImgObj, tempCanvas.renderAll.bind(tempCanvas));

        for (let i = 0; i < max; i++) {
            setProgress(Math.round(((i+1)/max)*100));
            const row = excelData[i];
            
            await new Promise(resolve => tempCanvas.loadFromJSON(originalJson, resolve));
            
            // Adjust scale back to 1 for high res
            const objects = tempCanvas.getObjects();
            
            for (let j = objects.length - 1; j >= 0; j--) {
                const obj = objects[j];
                
                // Scale up coordinates and dimensions
                obj.set({
                    left: obj.left / scale,
                    top: obj.top / scale,
                    scaleX: obj.scaleX / scale,
                    scaleY: obj.scaleY / scale
                });

                if (obj.type === 'i-text' || obj.type === 'text') {
                    let text = obj.text;
                    const matches = text.match(/{{(.*?)}}/g);
                    if (matches) {
                        matches.forEach(m => {
                            const key = m.replace('{{', '').replace('}}', '').trim();
                            // Case insensitive key match
                            const realKey = Object.keys(row).find(k => k.toLowerCase() === key.toLowerCase());
                            if (realKey && row[realKey] !== undefined) {
                                text = text.replace(m, row[realKey]);
                            } else {
                                text = text.replace(m, ""); // empty if not found
                            }
                        });
                        obj.set('text', text);
                    }
                } else if (obj.type === 'group' && obj.placeholderType) {
                    const type = obj.placeholderType;
                    const bRect = obj.getBoundingRect();
                    
                    if (type === 'foto') {
                        const photoCol = Object.keys(row).find(k => k.toLowerCase().includes('foto'));
                        if (photoCol && row[photoCol] && zipImages[row[photoCol]]) {
                            const imgObj = await loadFabricImage(zipImages[row[photoCol]]);
                            // Fill the bounding box
                            const sX = bRect.width / imgObj.width;
                            const sY = bRect.height / imgObj.height;
                            const scaleToFit = Math.max(sX, sY); // crop to fill
                            
                            imgObj.set({
                                originX: 'center', originY: 'center',
                                left: bRect.left + bRect.width/2, 
                                top: bRect.top + bRect.height/2,
                                scaleX: scaleToFit, scaleY: scaleToFit,
                                clipPath: new fabric.Rect({
                                    width: bRect.width / scaleToFit,
                                    height: bRect.height / scaleToFit,
                                    originX: 'center', originY: 'center'
                                })
                            });
                            tempCanvas.add(imgObj);
                            tempCanvas.remove(obj);
                        } else {
                            tempCanvas.remove(obj); // remove placeholder if no photo
                        }
                    } else if (type === 'qr') {
                        const qrCol = Object.keys(row).find(k => k.toLowerCase() === 'qr' || k.toLowerCase() === 'qrcode');
                        if (qrCol && row[qrCol]) {
                            const qrBase64 = await generateQR(row[qrCol]);
                            if (qrBase64) {
                                const qrObj = await loadFabricImage(qrBase64);
                                const sX = bRect.width / qrObj.width;
                                const sY = bRect.height / qrObj.height;
                                qrObj.set({
                                    left: bRect.left, top: bRect.top, 
                                    scaleX: sX, scaleY: sY
                                });
                                tempCanvas.add(qrObj);
                                tempCanvas.remove(obj);
                            }
                        } else {
                            tempCanvas.remove(obj);
                        }
                    } else {
                        tempCanvas.remove(obj);
                    }
                }
            }
            
            tempCanvas.renderAll();
            results.push(tempCanvas.toDataURL({format: 'jpeg', quality: 0.9}));
        }
        
        setGeneratedImages(results);
        setIsGenerating(false);
    };

    const downloadPDF = () => {
        // A4 PDF
        const pdf = new jspdf.jsPDF('p', 'mm', 'a4');
        const pageWidth = 210;
        const pageHeight = 297;
        
        // Size ID Card ISO CR80 = 85.6mm x 53.98mm
        const isLandscape = canvas.originalW > canvas.originalH;
        const cardW = isLandscape ? 85.6 : 54;
        const cardH = isLandscape ? 54 : 85.6;
        
        const marginX = 15;
        const marginY = 15;
        const spacingX = 5;
        const spacingY = 5;
        
        let x = marginX;
        let y = marginY;
        
        generatedImages.forEach((dataUrl, idx) => {
            if (x + cardW > pageWidth - marginX + 1) {
                x = marginX;
                y += cardH + spacingY;
            }
            if (y + cardH > pageHeight - marginY + 1) {
                pdf.addPage();
                x = marginX;
                y = marginY;
            }
            
            pdf.addImage(dataUrl, 'JPEG', x, y, cardW, cardH);
            
            // Draw Crop Marks optional
            pdf.setDrawColor(200, 200, 200);
            pdf.rect(x, y, cardW, cardH); // outline
            
            x += cardW + spacingX;
        });
        
        pdf.save('ID_Card_Massal_CetakPro.pdf');
    };

    return (
        <div className="min-h-screen flex flex-col">
            <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <a href="../../dashboard" className="text-gray-400 hover:text-gray-600 transition-colors">
                            <i className="fa-solid fa-arrow-left text-lg"></i>
                        </a>
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
                                <i className="fa-solid fa-id-card"></i>
                            </div>
                            <h1 className="font-bold text-gray-900">ID Card Massal <span className="text-blue-600">VDP</span></h1>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button className="bg-amber-100 text-amber-700 px-3 py-1.5 rounded-md text-xs font-bold border border-amber-200">
                            PREMIUM
                        </button>
                    </div>
                </div>
            </header>

            <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                
                {/* WIZARD PROGRESS */}
                <div className="flex items-center justify-between mb-8 max-w-3xl mx-auto relative">
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-200 -z-10 rounded-full"></div>
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-blue-600 -z-10 rounded-full transition-all duration-500" style={{width: `${((step-1)/4)*100}%`}}></div>
                    
                    {[1, 2, 3, 4, 5].map(s => (
                        <div key={s} className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shadow-sm transition-colors ${step >= s ? 'bg-blue-600 text-white' : 'bg-white text-gray-400 border border-gray-300'}`}>
                            {s}
                        </div>
                    ))}
                </div>

                {/* STEPS CONTENT */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 md:p-8">
                    
                    {step === 1 && (
                        <div className="text-center py-10">
                            <div className="w-20 h-20 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
                                <i className="fa-regular fa-image text-3xl"></i>
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload Desain Background</h2>
                            <p className="text-gray-500 mb-8 max-w-md mx-auto">Upload desain ID Card / ID Tag Anda dalam format JPG atau PNG. Kosongkan area yang akan diisi nama, foto, atau QR Code.</p>
                            
                            <label className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-medium cursor-pointer transition-colors shadow-sm inline-block">
                                <i className="fa-solid fa-upload mr-2"></i> Pilih File Gambar
                                <input type="file" accept="image/png, image/jpeg" className="hidden" onChange={handleBgUpload} />
                            </label>
                        </div>
                    )}

                    {step === 2 && (
                        <div>
                            <div className="flex flex-col md:flex-row gap-6">
                                {/* TOOLBAR */}
                                <div className="w-full md:w-64 flex-shrink-0 space-y-4">
                                    <div>
                                        <h3 className="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wider">Tambahkan Elemen</h3>
                                        <div className="space-y-2">
                                            <button onClick={() => addText('{{nama}}')} className="w-full flex items-center gap-3 p-3 text-left border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors">
                                                <i className="fa-solid fa-t text-gray-400"></i>
                                                <span className="text-sm font-medium text-gray-700">Teks Variabel</span>
                                            </button>
                                            <button onClick={() => addPlaceholder('foto', 'AREA FOTO', '#e2e8f0')} className="w-full flex items-center gap-3 p-3 text-left border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors">
                                                <i className="fa-regular fa-image text-gray-400"></i>
                                                <span className="text-sm font-medium text-gray-700">Area Foto</span>
                                            </button>
                                            <button onClick={() => addPlaceholder('qr', 'QR CODE', '#fef08a')} className="w-full flex items-center gap-3 p-3 text-left border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors">
                                                <i className="fa-solid fa-qrcode text-gray-400"></i>
                                                <span className="text-sm font-medium text-gray-700">QR Code</span>
                                            </button>
                                        </div>
                                    </div>

                                    {activeObject && (
                                        <div className="pt-4 border-t border-gray-100">
                                            <h3 className="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wider">Edit Elemen</h3>
                                            
                                            {activeObject.type === 'i-text' && (
                                                <div className="space-y-3 mb-4">
                                                    <div>
                                                        <label className="text-xs text-gray-500 mb-1 block">Warna Font</label>
                                                        <input type="color" value={activeObject.fill} onChange={(e) => { activeObject.set('fill', e.target.value); canvas.renderAll(); }} className="w-full h-8 cursor-pointer rounded-sm" />
                                                    </div>
                                                    <div>
                                                        <label className="text-xs text-gray-500 mb-1 block">Font Weight</label>
                                                        <select onChange={(e) => { activeObject.set('fontWeight', e.target.value); canvas.renderAll(); }} className="w-full text-sm border-gray-300 rounded-md p-1">
                                                            <option value="normal">Normal</option>
                                                            <option value="bold">Bold</option>
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label className="text-xs text-gray-500 mb-1 block">Alignment</label>
                                                        <select onChange={(e) => { activeObject.set('textAlign', e.target.value); canvas.renderAll(); }} className="w-full text-sm border-gray-300 rounded-md p-1">
                                                            <option value="left">Kiri</option>
                                                            <option value="center">Tengah</option>
                                                            <option value="right">Kanan</option>
                                                        </select>
                                                    </div>
                                                </div>
                                            )}

                                            <button onClick={deleteActiveObj} className="w-full py-2 text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg text-sm font-medium transition-colors">
                                                <i className="fa-solid fa-trash mr-2"></i> Hapus Elemen
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* CANVAS */}
                                <div className="flex-1 overflow-hidden" ref={canvasContainerRef} id="canvas-container">
                                    <div className="canvas-container bg-gray-100 flex items-center justify-center p-4 rounded-xl border border-dashed border-gray-300">
                                        <canvas id="id-canvas"></canvas>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-3 text-center">
                                        <i className="fa-solid fa-lightbulb text-amber-500 mr-1"></i>
                                        Klik elemen untuk mengatur posisi, warna, atau menghapusnya. Gunakan <b>{"{{nama_kolom}}"}</b> untuk teks variabel.
                                    </p>
                                </div>
                            </div>
                            
                            <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end">
                                <button onClick={() => setStep(3)} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors shadow-sm">
                                    Lanjut ke Data <i className="fa-solid fa-arrow-right ml-2"></i>
                                </button>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="text-center py-10">
                            <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                <i className="fa-solid fa-file-excel text-2xl"></i>
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload Data Excel</h2>
                            <p className="text-gray-500 mb-6 max-w-md mx-auto">Upload file .xlsx yang berisi data peserta. Pastikan judul kolom sesuai dengan variabel yang Anda buat (misal: "nama", "jabatan", "foto").</p>
                            
                            <label className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-xl font-medium cursor-pointer transition-colors shadow-sm inline-block mb-6">
                                <i className="fa-solid fa-upload mr-2"></i> Upload Excel/CSV
                                <input type="file" accept=".xlsx, .csv" className="hidden" onChange={handleExcelUpload} />
                            </label>

                            {excelData.length > 0 && (
                                <div className="bg-gray-50 rounded-xl p-4 text-left max-w-2xl mx-auto border border-gray-200">
                                    <p className="text-sm font-semibold text-gray-800 mb-2"><i className="fa-solid fa-check-circle text-emerald-500 mr-1"></i> Terbaca {excelData.length} baris data.</p>
                                    <p className="text-xs text-gray-500 mb-2">Kolom yang terdeteksi:</p>
                                    <div className="flex flex-wrap gap-2 mb-4">
                                        {excelColumns.map(col => (
                                            <span key={col} className="bg-white border border-gray-300 text-gray-700 px-2 py-1 rounded text-xs">{col}</span>
                                        ))}
                                    </div>
                                    <button onClick={() => setStep(4)} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium transition-colors">
                                        Lanjut Step Berikutnya
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {step === 4 && (
                        <div className="text-center py-10">
                            <div className="w-16 h-16 bg-purple-50 text-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                <i className="fa-solid fa-file-zipper text-2xl"></i>
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload Foto (File ZIP)</h2>
                            <p className="text-gray-500 mb-6 max-w-md mx-auto">Jika desain Anda membutuhkan foto, kumpulkan semua foto dalam 1 folder lalu Compress ke .ZIP. Nama file foto harus sama dengan yang tertulis di Excel.</p>
                            
                            <div className="flex justify-center gap-4 mb-8">
                                <button onClick={() => handleGenerate()} className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-xl font-medium transition-colors">
                                    Lewati (Tanpa Foto)
                                </button>
                                <label className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-xl font-medium cursor-pointer transition-colors shadow-sm">
                                    <i className="fa-solid fa-upload mr-2"></i> Upload ZIP File
                                    <input type="file" accept=".zip" className="hidden" onChange={handleZipUpload} />
                                </label>
                            </div>

                            {zipFilesCount > 0 && (
                                <div className="bg-gray-50 rounded-xl p-4 text-center max-w-sm mx-auto border border-gray-200">
                                    <p className="text-sm font-semibold text-gray-800 mb-4"><i className="fa-solid fa-check-circle text-emerald-500 mr-1"></i> Terbaca {zipFilesCount} foto dari ZIP.</p>
                                    <button onClick={() => handleGenerate()} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-medium transition-colors">
                                        Mulai Generate 🚀
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {step === 5 && (
                        <div className="py-6">
                            {isGenerating ? (
                                <div className="text-center py-20">
                                    <div className="inline-block animate-spin w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full mb-4"></div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-2">Sedang Memproses...</h3>
                                    <p className="text-gray-500">Generating {progress}% (Max 50 per batch)</p>
                                </div>
                            ) : (
                                <div>
                                    <div className="flex flex-col md:flex-row justify-between items-center mb-6 pb-6 border-b border-gray-100 gap-4">
                                        <div>
                                            <h2 className="text-2xl font-bold text-gray-900 mb-1">Berhasil Dibuat! 🎉</h2>
                                            <p className="text-gray-500 text-sm">{generatedImages.length} ID Card siap dicetak.</p>
                                        </div>
                                        <div className="flex gap-3">
                                            <button onClick={() => { setStep(1); setExcelData([]); setGeneratedImages([]); setZipImages({}); }} className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
                                                Buat Baru
                                            </button>
                                            <button onClick={downloadPDF} className="px-5 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors flex items-center gap-2">
                                                <i className="fa-solid fa-file-pdf"></i> Download PDF A4
                                            </button>
                                        </div>
                                    </div>
                                    
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-h-[500px] overflow-y-auto p-2 bg-gray-50 rounded-xl border border-gray-200">
                                        {generatedImages.map((img, i) => (
                                            <div key={i} className="bg-white p-2 rounded-lg shadow-sm border border-gray-100">
                                                <img src={img} alt={`Card ${i+1}`} className="w-full h-auto rounded border border-gray-100" />
                                                <p className="text-center text-xs text-gray-400 mt-2">Card #{i+1}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
