const { useState, useRef, useEffect } = React;

const Icon = ({ name, size = 24, className = "" }) => {
    const iconRef = useRef(null);
    useEffect(() => {
        if (iconRef.current) {
            iconRef.current.innerHTML = `<i data-lucide="${name}"></i>`;
            lucide.createIcons({
                root: iconRef.current,
                nameAttr: 'data-lucide',
                attrs: { class: className, "stroke-width": 2, width: size, height: size }
            });
        }
    }, [name, size, className]);
    return <span ref={iconRef} className="inline-flex items-center justify-center"></span>;
};

const ImagePlus = (p) => <Icon name="image-plus" {...p} />;
const Sparkles = (p) => <Icon name="sparkles" {...p} />;
const UploadCloud = (p) => <Icon name="upload-cloud" {...p} />;
const Download = (p) => <Icon name="download" {...p} />;
const Trash2 = (p) => <Icon name="trash-2" {...p} />;
const ChevronLeft = (p) => <Icon name="chevron-left" {...p} />;
const AlertCircle = (p) => <Icon name="alert-circle" {...p} />;

const App = () => {
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [promptText, setPromptText] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);
    const [resultImage, setResultImage] = useState(null);
    const [errorMsg, setErrorMsg] = useState("");
    const [isTranslating, setIsTranslating] = useState(false);
    
    const fileInputRef = useRef(null);

    const handleTranslate = async () => {
        const text = promptText.trim();
        if (!text) {
            setErrorMsg("Masukkan deskripsi latar belakang yang ingin diterjemahkan.");
            return;
        }

        setIsTranslating(true);
        setErrorMsg("");

        try {
            const response = await fetch('../../api/api_translate.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: text })
            });

            if (!response.ok) throw new Error('Gagal menghubungi server terjemahan.');
            
            const data = await response.json();
            if (data.error) throw new Error(data.error);
            if (data.translated_text) {
                setPromptText(data.translated_text);
            }
        } catch (e) {
            setErrorMsg(e.message || "Gagal menerjemahkan.");
        } finally {
            setIsTranslating(false);
        }
    };

    const handleFile = (file) => {
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            setErrorMsg("Harap pilih file gambar (JPG/PNG).");
            return;
        }
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
        setResultImage(null);
        setErrorMsg("");
    };

    const executeAI = async () => {
        setErrorMsg("");
        setResultImage(null);
        
        const trimmedPrompt = promptText.trim();
        if (!imageFile) {
            setErrorMsg("Gambar harus diunggah terlebih dahulu.");
            return;
        }
        if (!trimmedPrompt) {
            setErrorMsg("Harap masukkan deskripsi (prompt) latar belakang yang baru.");
            return;
        }

        setIsProcessing(true);

        try {
            const form = new FormData();
            form.append('image_file', imageFile);
            form.append('prompt', trimmedPrompt);

            const response = await fetch('api.php', { method: 'POST', body: form });
            
            if (!response.ok) {
                const contentType = response.headers.get("content-type");
                if (contentType && contentType.includes("application/json")) {
                    const errJson = await response.json();
                    throw new Error(errJson.error || "Gagal memproses gambar.");
                } else {
                    throw new Error(`Gagal terhubung ke server (HTTP ${response.status}).`);
                }
            }

            const buffer = await response.arrayBuffer();
            const blob = new Blob([buffer], { type: 'image/jpeg' });
            setResultImage(URL.createObjectURL(blob));
            
        } catch (err) {
            setErrorMsg(err.message || "Terjadi kesalahan sistem.");
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="bg-white border-b px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
                <div className="flex items-center gap-4">
                    <a href="../../dashboard" className="p-2 hover:bg-gray-100 rounded-full"><ChevronLeft size={24} /></a>
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-500 text-white p-2 rounded-lg"><ImagePlus size={20} /></div>
                        <div>
                            <h1 className="text-xl font-bold text-gray-800">Replace Background AI</h1>
                            <p className="text-sm text-gray-500">Ganti latar belakang dengan AI Generatif.</p>
                        </div>
                    </div>
                </div>
            </header>

            <main className="flex-1 p-4 md:p-8 max-w-6xl mx-auto w-full">
                {errorMsg && (
                    <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded-r-lg flex items-center gap-3 shadow-sm">
                        <AlertCircle size={24} className="shrink-0" /> <span className="font-medium">{errorMsg}</span>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-8 flex flex-col gap-6">
                        {!resultImage ? (
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col min-h-[400px]">
                                {!imagePreview ? (
                                    <div 
                                        className="flex-1 border-4 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center hover:bg-gray-50 hover:border-blue-400 transition-colors cursor-pointer p-8"
                                        onDragOver={e => e.preventDefault()}
                                        onDrop={e => { e.preventDefault(); if(e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); }}
                                        onClick={() => fileInputRef.current.click()}
                                    >
                                        <div className="bg-blue-100 p-5 rounded-full mb-4 text-blue-500"><UploadCloud size={40} /></div>
                                        <h3 className="text-xl font-bold text-gray-800 mb-2">Upload Gambar</h3>
                                        <p className="text-gray-500 text-center">Klik atau Drag & Drop gambar kesini</p>
                                        <input type="file" ref={fileInputRef} onChange={e => handleFile(e.target.files[0])} accept="image/*" className="hidden" />
                                    </div>
                                ) : (
                                    <div className="flex-1 flex flex-col items-center justify-center relative bg-gray-100 rounded-xl overflow-hidden border border-gray-200">
                                        <img src={imagePreview} className="max-w-full max-h-[60vh] object-contain block" />
                                        <div className="absolute top-3 right-3">
                                            <button onClick={() => { setImageFile(null); setImagePreview(null); setPromptText(""); }} className="bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 shadow text-sm font-medium flex gap-2"><Trash2 size={16}/> Ganti Foto</button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col">
                                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2"><Sparkles size={20} className="text-blue-500" /> Hasil AI</h3>
                                <div className="bg-gray-100 rounded-xl overflow-hidden flex items-center justify-center p-4">
                                    <img src={resultImage} className="max-w-full max-h-[60vh] shadow-sm" />
                                </div>
                                <div className="mt-6 flex justify-between items-center">
                                    <button onClick={() => setResultImage(null)} className="text-gray-600 font-medium hover:text-gray-900 px-4 py-2 flex items-center gap-2">Edit Lagi</button>
                                    <a href={resultImage} download={`replace-bg-${Date.now()}.jpg`} className="bg-blue-600 text-white font-bold py-3 px-8 rounded-xl shadow-lg hover:bg-blue-700 transition-colors flex items-center gap-2">
                                        <Download size={20} /> Download
                                    </a>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="lg:col-span-4 flex flex-col gap-6">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800 mb-4 border-b pb-4">Studio Latar Belakang</h3>
                            
                            <div className="mb-6">
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700">Latar Belakang Baru</label>
                                        <span className="block text-xs text-blue-600 font-normal mt-0.5">(Harap gunakan Bahasa Inggris)</span>
                                    </div>
                                    <button 
                                        type="button" 
                                        onClick={handleTranslate} 
                                        disabled={isTranslating}
                                        className="text-xs font-medium text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors bg-blue-50 hover:bg-blue-100 px-2.5 py-1.5 rounded-md mt-1 disabled:opacity-50"
                                    >
                                        {isTranslating ? (
                                            <>
                                                <svg className="animate-spin h-3.5 w-3.5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                                Menerjemahkan...
                                            </>
                                        ) : (
                                            <>
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"></path></svg>
                                                Translate ke Inggris
                                            </>
                                        )}
                                    </button>
                                </div>
                                <textarea 
                                    rows="4" 
                                    value={promptText}
                                    onChange={e => setPromptText(e.target.value)}
                                    placeholder="Contoh: At a coffee shop in Paris with warm lighting, bokeh blur"
                                    className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                                ></textarea>
                            </div>

                            {!resultImage && (
                                <button 
                                    onClick={executeAI} disabled={isProcessing || !imageFile || !promptText.trim()}
                                    className={`w-full py-4 rounded-xl font-bold text-white shadow-md flex justify-center items-center gap-2 transition-all ${isProcessing || !imageFile || !promptText.trim() ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'}`}
                                >
                                    {isProcessing ? 'Memproses AI (Harap Tunggu)...' : <><Sparkles size={20} /> Ganti Latar Belakang</>}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
