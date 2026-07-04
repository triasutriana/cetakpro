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

const Sticker = (p) => <Icon name="sticker" {...p} />;
const Sparkles = (p) => <Icon name="sparkles" {...p} />;
const Download = (p) => <Icon name="download" {...p} />;
const ChevronLeft = (p) => <Icon name="chevron-left" {...p} />;
const AlertCircle = (p) => <Icon name="alert-circle" {...p} />;
const Wand2 = (p) => <Icon name="wand-2" {...p} />;

const SAMPLE_PROMPT = `Create a cute premium food business sticker logo for a street food brand named "BASERENGKU".

Style:
Kawaii mascot logo, Japanese chibi illustration, cute food packaging sticker, pastel color palette, professional branding, high-quality vector artwork, clean line art, symmetrical composition, sticker printing ready.

Main Character:
A cute chibi girl street food seller with big sparkling brown eyes, rosy cheeks, smiling expression, winking face, brown hair in a bun, yellow polka-dot headband, yellow apron with a heart symbol.

Scene:
The mascot stands behind a charming street food stall with a pink striped canopy. The stall displays various delicious street foods including skewers, fried snacks, meatballs, and french fries. Cute food containers have adorable smiling faces. A small signboard says "FOOD STREET".

Logo Shape:
Large scalloped circular badge with thick decorative border. Double outline frame with soft orange and cream colors. Elegant sticker-style edge.

Typography:
Large ribbon banner across the bottom center displaying the brand name "BASERENGKU" in bold rounded white letters with thick dark brown outline. Under the main name, a small yellow capsule label contains the text "FOOD STREET".

Decorations:
Small pink hearts, sparkles, stars, soft highlights, cute kawaii details, warm and friendly atmosphere.

Color Palette:
Pastel peach, pastel pink, cream, soft orange, warm yellow, light brown, soft white.

Layout:
Centered mascot illustration, perfectly symmetrical badge composition, clean white background, suitable for packaging stickers, food labels, branding materials, social media profile logo, and product packaging.

Design Quality:
Ultra detailed vector logo, premium mascot branding, crisp outlines, professional sticker logo design, printable quality, transparent background, 1:1 aspect ratio, kawaii food business branding, adorable and commercial-ready.`;

const App = () => {
    const [promptText, setPromptText] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);
    const [resultImage, setResultImage] = useState(null);
    const [errorMsg, setErrorMsg] = useState("");
    const [isTranslating, setIsTranslating] = useState(false);

    const fillSamplePrompt = () => {
        setPromptText(SAMPLE_PROMPT);
    };

    const handleTranslate = async () => {
        const text = promptText.trim();
        if (!text) {
            setErrorMsg("Masukkan deskripsi stiker yang ingin diterjemahkan.");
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

    const executeAI = async () => {
        setErrorMsg("");
        setResultImage(null);
        
        const trimmedPrompt = promptText.trim();
        if (!trimmedPrompt) {
            setErrorMsg("Harap masukkan deskripsi (prompt) logo stiker Anda.");
            return;
        }

        setIsProcessing(true);

        try {
            const form = new FormData();
            form.append('prompt', trimmedPrompt);

            // Kita reuse backend Photoroom/Clipdrop Text to Image yang sudah ada
            const response = await fetch('../../api/generate-image.php', { 
                method: 'POST', 
                body: form 
            });
            
            if (!response.ok) {
                const contentType = response.headers.get("content-type");
                if (contentType && contentType.includes("application/json")) {
                    const errJson = await response.json();
                    throw new Error(errJson.error || "Gagal membuat gambar.");
                } else {
                    throw new Error(`Gagal terhubung ke server (HTTP ${response.status}).`);
                }
            }

            const buffer = await response.arrayBuffer();
            const blob = new Blob([buffer], { type: 'image/jpeg' }); // Format dinamis, ini hanya utk penampil
            setResultImage(URL.createObjectURL(blob));
            
        } catch (err) {
            setErrorMsg(err.message || "Terjadi kesalahan sistem.");
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="min-h-screen bg-pink-50/30 flex flex-col">
            <header className="bg-white border-b px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
                <div className="flex items-center gap-4">
                    <a href="../../dashboard" className="p-2 hover:bg-gray-100 rounded-full"><ChevronLeft size={24} /></a>
                    <div className="flex items-center gap-3">
                        <div className="bg-gradient-to-r from-pink-500 to-purple-500 text-white p-2 rounded-lg shadow-sm">
                            <Sticker size={20} />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-gray-800">Sticker Logo <span className="gradient-text">Generator</span></h1>
                            <p className="text-sm text-gray-500">Ciptakan logo stiker premium dengan kecerdasan buatan.</p>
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
                    <div className="lg:col-span-5 flex flex-col gap-6">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
                            {/* Dekorasi kecil */}
                            <div className="absolute top-0 right-0 w-32 h-32 bg-pink-100 rounded-bl-full -z-0 opacity-50"></div>
                            
                            <div className="relative z-10">
                                <div className="flex justify-between items-center mb-4 border-b pb-4">
                                    <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                        <Wand2 size={20} className="text-pink-500" /> Mantra (Prompt)
                                    </h3>
                                    <button 
                                        onClick={fillSamplePrompt}
                                        className="text-xs font-bold text-purple-600 bg-purple-100 hover:bg-purple-200 px-3 py-1.5 rounded-full transition-colors flex items-center gap-1"
                                    >
                                        <Sparkles size={12} /> Coba "Baserengku"
                                    </button>
                                </div>
                                
                                <div className="mb-6">
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <p className="text-sm text-gray-600 leading-relaxed">
                                                Jelaskan sedetail mungkin bentuk logo stiker yang Anda inginkan (Karakter, Gaya, Warna, dan Teks).
                                            </p>
                                            <span className="block text-xs text-purple-600 font-normal mt-1">(Harap gunakan Bahasa Inggris)</span>
                                        </div>
                                        <button 
                                            type="button" 
                                            onClick={handleTranslate} 
                                            disabled={isTranslating}
                                            className="text-xs font-medium text-purple-600 hover:text-purple-800 flex items-center gap-1 transition-colors bg-purple-50 hover:bg-purple-100 px-2.5 py-1.5 rounded-md mt-1 disabled:opacity-50 whitespace-nowrap ml-2 shrink-0"
                                        >
                                            {isTranslating ? (
                                                <>
                                                    <svg className="animate-spin h-3.5 w-3.5 text-purple-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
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
                                        rows="12" 
                                        value={promptText}
                                        onChange={e => setPromptText(e.target.value)}
                                        placeholder="Contoh: Create a cute premium food business sticker logo for a street food brand..."
                                        className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 outline-none resize-none text-sm leading-relaxed bg-gray-50"
                                    ></textarea>
                                </div>

                                <button 
                                    onClick={executeAI} disabled={isProcessing || !promptText.trim()}
                                    className={`w-full py-4 rounded-xl font-bold text-white shadow-md shadow-pink-500/20 flex justify-center items-center gap-2 transition-all transform hover:-translate-y-0.5 ${isProcessing || !promptText.trim() ? 'bg-gray-400 cursor-not-allowed transform-none' : 'bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600'}`}
                                >
                                    {isProcessing ? 'Memanggil AI (Mohon Tunggu)...' : <><Sparkles size={20} /> Generate Logo Stiker</>}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-7 flex flex-col gap-6">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col min-h-[500px]">
                            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2 border-b pb-4">
                                <Sticker size={20} className="text-purple-500" /> Hasil Stiker
                            </h3>
                            
                            {!resultImage ? (
                                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-gray-100 rounded-xl bg-gray-50/50">
                                    <div className="bg-white p-6 rounded-full shadow-sm mb-4">
                                        <Sticker size={48} className="text-gray-300" />
                                    </div>
                                    <h4 className="text-lg font-bold text-gray-400 mb-2">Area Kanvas Stiker</h4>
                                    <p className="text-sm text-gray-400 max-w-sm">Ketik prompt Anda dan klik tombol Generate untuk melihat hasilnya di sini.</p>
                                </div>
                            ) : (
                                <div className="flex-1 flex flex-col">
                                    <div className="flex-1 bg-gray-100 rounded-xl flex items-center justify-center p-8 border border-gray-200 relative overflow-hidden" style={{ backgroundImage: "url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAYAAACNiR0NAAAAMElEQVQ4T2NkYOD4z8DAwMgABXSMOoYMhgYGRsZ/DAwMDEwMBxXSMQoZMRgYGRgZAD99D/EdE/FkAAAAAElFTkSuQmCC')" }}>
                                        {/* Drop shadow elegan khusus untuk menonjolkan bentuk stiker */}
                                        <img src={resultImage} className="max-w-full max-h-[500px] object-contain drop-shadow-2xl rounded-2xl" alt="Generated Logo" />
                                    </div>
                                    
                                    <div className="mt-6 flex justify-between items-center bg-gray-50 p-4 rounded-xl border border-gray-100">
                                        <div>
                                            <p className="font-bold text-gray-800">Selesai!</p>
                                            <p className="text-xs text-gray-500">Logo stiker Anda siap diunduh.</p>
                                        </div>
                                        <a href={resultImage} download={`sticker-logo-${Date.now()}.jpg`} className="bg-purple-600 text-white font-bold py-2.5 px-6 rounded-lg shadow hover:bg-purple-700 transition-colors flex items-center gap-2">
                                            <Download size={18} /> Download
                                        </a>
                                    </div>
                                </div>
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
