const { useState, useEffect, useRef } = React;

// Komponen Helper Ikon Lucide
const Icon = ({ name, size = 18, className = "" }) => {
    useEffect(() => {
        if (window.lucide) window.lucide.createIcons();
    }, [name]);
    return <i data-lucide={name} style={{ width: size, height: size }} class={`inline-block ${className}`}></i>;
};

// Komponen Pembungkus Section Form
const FormSection = ({ title, iconName, children }) => (
    <div class="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden mb-6">
        <div class="bg-gray-50 px-4 py-3 border-b border-gray-200 flex items-center gap-2">
            {iconName && <Icon name={iconName} size={18} class="text-blue-400" />}
            <h3 class="font-semibold text-gray-800 text-sm md:text-base">{title}</h3>
        </div>
        <div class="p-4 space-y-4">
            {children}
        </div>
    </div>
);

// Komponen WYSIWYG Quill (Vanilla wrapper for React)
const QuillEditor = ({ value, onChange }) => {
    const editorRef = useRef(null);
    const quillInstance = useRef(null);

    useEffect(() => {
        if (!quillInstance.current && editorRef.current) {
            quillInstance.current = new Quill(editorRef.current, {
                theme: 'snow',
                placeholder: 'Tuliskan catatan kasar Anda di sini... (Contoh: Rapat dihadiri pak budi dan bu susi. Keputusannya semua wajib hadir jam 8 pagi.)',
                modules: {
                    table: true,
                    toolbar: [
                        [{ 'header': [1, 2, 3, false] }, { 'size': ['small', false, 'large', 'huge'] }],
                        ['bold', 'italic', 'underline'],
                        [{ 'list': 'ordered' }, { 'list': 'bullet' }],
                        ['table'],
                        ['clean']
                    ]
                }
            });
            quillInstance.current.on('text-change', () => {
                onChange(quillInstance.current.root.innerHTML);
            });

            if (value) {
                quillInstance.current.clipboard.dangerouslyPasteHTML(value);
            }
        }
    }, []);

    useEffect(() => {
        if (quillInstance.current && value !== quillInstance.current.root.innerHTML) {
            const currentSelection = quillInstance.current.getSelection();
            quillInstance.current.clipboard.dangerouslyPasteHTML(value);
            if (currentSelection) quillInstance.current.setSelection(currentSelection);
        }
    }, [value]);

    return <div ref={editorRef} style={{ minHeight: '150px', backgroundColor: 'white' }} />;
};

// Komponen Input Gambar / Upload Berkas
const ImageUploader = ({ label, imageSrc, uploadKey, multiple = false, onUpload, onRemove }) => (
    <div class="mb-4">
        <label class="block text-sm font-medium text-gray-700 mb-2">{label}</label>
        {multiple ? (
            <div>
                <input type="file" accept="image/*" multiple onChange={(e) => onUpload(e, uploadKey)} class="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-500 cursor-pointer" />
                {imageSrc && imageSrc.length > 0 && (
                    <div class="flex flex-wrap gap-2 mt-3">
                        {imageSrc.map((src, idx) => (
                            <div key={idx} class="relative w-20 h-20 border border-gray-300 rounded bg-gray-50 overflow-hidden group">
                                <img src={src} alt="Dokumentasi" class="w-full h-full object-cover" />
                                <button onClick={() => onRemove(uploadKey, idx)} class="absolute inset-0 bg-red-600/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Icon name="trash-2" size={18} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        ) : (
            <div>
                {!imageSrc ? (
                    <input type="file" accept="image/*" onChange={(e) => onUpload(e, uploadKey)} class="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-500 cursor-pointer" />
                ) : (
                    <div class="relative w-full max-w-[250px] border border-gray-300 rounded bg-gray-50 p-2 overflow-hidden group">
                        <img src={imageSrc} alt={label} class="w-full h-auto object-contain max-h-24" />
                        <button onClick={() => onRemove(uploadKey)} class="absolute top-1 right-1 bg-red-500 text-white p-1.5 rounded-full shadow hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100">
                            <Icon name="trash-2" size={14} />
                        </button>
                    </div>
                )}
            </div>
        )}
    </div>
);

// APLIKASI UTAMA
function App() {
    const [activeTab, setActiveTab] = useState('form');
    const [isExporting, setIsExporting] = useState(false);
    const [isGeneratingAI, setIsGeneratingAI] = useState(false);

    const [formData, setFormData] = useState({
        kegiatan: 'Rapat Pembagian Rumpun Ilmu',
        penandatanganJabatan: 'Ketua Program Studi',
        penandatanganNama: 'Ipan Ripai, M.Kom',
        penandatanganNIK: '04113601201102016'
    });

    const [wysiwygContent, setWysiwygContent] = useState('');

    const [images, setImages] = useState({
        kopSurat: null,
        footer: null,
        ttd: null,
        stempel: null,
        dokumentasi: []
    });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleGenerateAI = async () => {
        if (!wysiwygContent || wysiwygContent.trim() === '<p><br></p>') {
            alert("Harap tuliskan catatan kasar / poin-poin rapat Anda terlebih dahulu di dalam kotak teks!");
            return;
        }

        setIsGeneratingAI(true);

        try {
            const response = await fetch('../../api/api_gemini.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    judul: formData.kegiatan,
                    catatan: wysiwygContent
                })
            });

            const result = await response.json();

            if (result.success) {
                setWysiwygContent(result.data);
                setActiveTab('preview'); // Langsung buka tab preview
            } else {
                alert(result.error || "Gagal menghubungi AI Google Gemini.");
            }
        } catch (err) {
            console.error(err);
            alert("Koneksi gagal. Pastikan API proxy tersedia.");
        } finally {
            setIsGeneratingAI(false);
        }
    };

    const handleImageUpload = (e, key) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        if (key === 'dokumentasi') {
            Array.from(files).forEach(file => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    setImages(prev => ({ ...prev, dokumentasi: [...prev.dokumentasi, reader.result] }));
                };
                reader.readAsDataURL(file);
            });
        } else {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImages(prev => ({ ...prev, [key]: reader.result }));
            };
            reader.readAsDataURL(files[0]);
        }
        e.target.value = null;
    };

    const removeImage = (key, index = null) => {
        if (key === 'dokumentasi' && index !== null) {
            setImages(prev => ({ ...prev, dokumentasi: prev.dokumentasi.filter((_, i) => i !== index) }));
        } else {
            setImages(prev => ({ ...prev, [key]: null }));
        }
    };

    const handleDownloadPDF = () => {
        setIsExporting(true);
        setTimeout(() => {
            const element = document.getElementById('pdf-content-wrapper');
            const opt = {
                margin: 0,
                filename: `Berita_Acara_${formData.kegiatan.replace(/\s+/g, '_')}.pdf`,
                image: { type: 'jpeg', quality: 1 },
                html2canvas: { scale: 2, useCORS: true, scrollY: 0 },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
            };

            if (!window.html2pdf) {
                const script = document.createElement('script');
                script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
                script.onload = () => { window.html2pdf().set(opt).from(element).save().then(() => setIsExporting(false)); };
                document.body.appendChild(script);
            } else {
                window.html2pdf().set(opt).from(element).save().then(() => setIsExporting(false));
            }
        }, 150);
    };

    // Komponen Pembantu Pemosisian Dokumen Dinamis
    const KopSuratElement = () => (
        <div class="absolute top-[15mm] left-[20mm] right-[20mm] h-[100px] flex items-start justify-center z-20 pointer-events-none">
            {images.kopSurat && <img src={images.kopSurat} alt="Kop Surat" class="w-full h-full object-contain object-top" />}
        </div>
    );

    const FooterElement = () => (
        <div class="absolute bottom-[15mm] left-[20mm] right-[20mm] h-[30px] flex items-end justify-center z-20 pointer-events-none">
            {images.footer && <img src={images.footer} alt="Footer" class="w-full h-full object-contain object-bottom" />}
        </div>
    );

    const contentAreaStyle = {
        top: 'calc(15mm + 100px + 5mm)',
        bottom: 'calc(15mm + 30px + 5mm)'
    };

    return (
        <div class="h-screen bg-transparent flex flex-col font-sans text-gray-800 overflow-hidden">

            {/* BAR NAVIGASI ATAS */}
            <header class="print-hide bg-white backdrop-blur-xl border-b border-gray-200 text-white px-6 py-4 shadow-lg flex items-center justify-between z-20 shrink-0">
                <div>
                    <h1 class="text-base md:text-xl font-black bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent leading-tight flex items-center gap-2">
                        <Icon name="file-text" size={20} class="text-blue-400" />
                        Sistem Berita Acara AI
                    </h1>
                    <p class="text-gray-600 text-xs hidden sm:block mt-0.5">Powered by 1Click Ecosytem</p>
                </div>
                <div class="flex items-center gap-2">
                    <button onClick={() => window.print()} class="bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-semibold shadow-sm transition-colors">
                        <Icon name="printer" size={16} /> <span class="hidden md:inline">Print / Simpan</span>
                    </button>
                    <button onClick={handleDownloadPDF} disabled={isExporting} class="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-semibold shadow-lg shadow-blue-500/20 transition-all disabled:opacity-50">
                        <Icon name={isExporting ? "loader-2" : "download"} size={16} className={isExporting ? "animate-spin" : ""} />
                        {isExporting ? 'Memproses...' : 'Download PDF'}
                    </button>
                </div>
            </header>

            {/* TABS MENU DI HP */}
            <div class="lg:hidden flex bg-white border-b border-gray-200 print-hide shrink-0">
                <button onClick={() => setActiveTab('form')} class={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 ${activeTab === 'form' ? 'text-blue-400 border-b-2 border-blue-400 bg-gray-100' : 'text-gray-600'}`}>
                    <Icon name="edit-2" size={16} /> Isi Form Data
                </button>
                <button onClick={() => setActiveTab('preview')} class={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 ${activeTab === 'preview' ? 'text-blue-400 border-b-2 border-blue-400 bg-gray-100' : 'text-gray-600'}`}>
                    <Icon name="eye" size={16} /> Lihat Preview
                </button>
            </div>

            {/* KONTEN UTAMA */}
            <main class="flex-1 flex flex-col lg:flex-row overflow-hidden relative">

                {/* PANEL KIRI: INPUT FORM */}
                <div class={`w-full lg:w-[500px] xl:w-[550px] bg-white backdrop-blur border-r border-gray-200 overflow-y-auto custom-scrollbar p-4 md:p-6 pb-24 print-hide shrink-0 shadow-2xl z-10 ${activeTab === 'form' ? 'block' : 'hidden lg:block'}`}>

                    <FormSection title="Data Kegiatan" iconName="calendar">
                        <div>
                            <label class="block text-xs font-medium text-gray-600 mb-1">Nama / Judul Kegiatan</label>
                            <input type="text" name="kegiatan" value={formData.kegiatan} onChange={handleInputChange} class="w-full border border-gray-300 bg-white text-gray-800 rounded p-2 text-sm focus:border-blue-500 outline-none font-bold" />
                        </div>
                    </FormSection>

                    <FormSection title="Informasi Inti (Peserta & Poin Rapat)" iconName="sparkles">
                        <p class="text-xs text-gray-500 mb-3 leading-relaxed">
                            Tuliskan siapa saja yang hadir dan poin-poin hasil rapat secara kasar/singkat. Lalu klik tombol <strong>Generate dengan AI</strong> untuk menyulapnya menjadi Berita Acara yang sangat formal!
                        </p>

                        <div class="mb-4">
                            <QuillEditor value={wysiwygContent} onChange={setWysiwygContent} />
                        </div>

                        <button onClick={handleGenerateAI} disabled={isGeneratingAI} class="w-full bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-purple-500/30 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50">
                            {isGeneratingAI ? (
                                <><Icon name="loader-2" size={18} className="animate-spin" /> Mengolah Berita Acara...</>
                            ) : (
                                <><Icon name="sparkles" size={18} /> Generate dengan AI</>
                            )}
                        </button>
                    </FormSection>

                    <FormSection title="Otorisasi & Penandatangan" iconName="file-signature">
                        <div class="space-y-3">
                            <input type="text" name="penandatanganJabatan" placeholder="Nama Jabatan Struktural" value={formData.penandatanganJabatan} onChange={handleInputChange} class="w-full border border-gray-300 bg-white text-gray-800 rounded p-2 text-sm focus:border-blue-500 outline-none placeholder-slate-500" />
                            <input type="text" name="penandatanganNama" placeholder="Nama Lengkap Beserta Gelar" value={formData.penandatanganNama} onChange={handleInputChange} class="w-full border border-gray-300 bg-white text-gray-800 rounded p-2 text-sm focus:border-blue-500 outline-none placeholder-slate-500 font-bold" />
                            <input type="text" name="penandatanganNIK" placeholder="Nomor Induk Pegawai / NIK / NIDN" value={formData.penandatanganNIK} onChange={handleInputChange} class="w-full border border-gray-300 bg-white text-gray-800 rounded p-2 text-sm focus:border-blue-500 outline-none placeholder-slate-500" />
                        </div>
                    </FormSection>

                    <FormSection title="Lampiran Atribut Resmi" iconName="image">
                        <ImageUploader label="1. Gambar Kop Surat Universitas/Prodi" imageSrc={images.kopSurat} uploadKey="kopSurat" onUpload={handleImageUpload} onRemove={removeImage} />
                        <ImageUploader label="2. Berkas Tanda Tangan Digital" imageSrc={images.ttd} uploadKey="ttd" onUpload={handleImageUpload} onRemove={removeImage} />
                        <ImageUploader label="3. Berkas Stempel / Cap Resmi" imageSrc={images.stempel} uploadKey="stempel" onUpload={handleImageUpload} onRemove={removeImage} />
                        <ImageUploader label="4. Gambar Elemen Footer Dokumen" imageSrc={images.footer} uploadKey="footer" onUpload={handleImageUpload} onRemove={removeImage} />
                    </FormSection>

                    <FormSection title="Dokumentasi Visual Kegiatan" iconName="camera">
                        <ImageUploader label="Pilih Berkas Foto Dokumentasi (Bisa banyak sekaligus)" imageSrc={images.dokumentasi} uploadKey="dokumentasi" multiple={true} onUpload={handleImageUpload} onRemove={removeImage} />
                    </FormSection>

                </div>

                {/* PANEL KANAN: LIVE PREVIEW DOKUMEN REAL-TIME A4 */}
                <div class={`flex-1 bg-transparent p-4 md:p-8 overflow-auto custom-scrollbar print:block print:p-0 print:bg-white print:overflow-visible ${activeTab === 'preview' ? 'block' : 'hidden lg:block'}`}>

                    <div id="pdf-content-wrapper" class={`flex flex-col mx-auto print:gap-0 ${isExporting ? 'gap-0' : 'gap-8'}`} style={{ width: '210mm' }}>

                        {/* HALAMAN 1: BERITA ACARA UTAMA */}
                        <div class="page-break relative bg-white flex flex-col font-sans text-black shrink-0 shadow-2xl print:shadow-none" style={{ width: '210mm', height: '297mm', boxSizing: 'border-box', fontSize: '12pt' }}>

                            <KopSuratElement />

                            {/* AREA KONTEN BERITA ACARA */}
                            <div class="absolute left-[20mm] right-[20mm] flex flex-col z-10 text-justify" style={contentAreaStyle}>
                                <div class="text-center mb-8 shrink-0">
                                    <h1 class="font-bold underline tracking-wide uppercase" style={{ fontSize: '14pt' }}>BERITA ACARA</h1>
                                    <h2 class="font-bold uppercase mt-1 px-4" style={{ fontSize: '13pt' }}>{formData.kegiatan}</h2>
                                </div>

                                {/* HASIL KONTEN DARI WYSIWYG / AI */}
                                <div
                                    class="flex-1 overflow-hidden leading-relaxed custom-html-content"
                                    dangerouslySetInnerHTML={{ __html: wysiwygContent || '<p class="text-gray-400 italic text-center mt-10">...Konten Berita Acara akan muncul di sini...</p>' }}
                                ></div>

                                {/* BLOK TANDA TANGAN & CAP */}
                                <div class="flex justify-end mt-auto pt-4 shrink-0">
                                    <div class="text-center w-[280px]">
                                        <p class="mb-2" style={{ fontSize: '11pt' }}>{formData.penandatanganJabatan || '...'},</p>

                                        <div class="h-24 flex items-center justify-center relative my-1">
                                            {images.stempel && (
                                                <img src={images.stempel} alt="Stempel" class="absolute left-4 top-1/2 -translate-y-1/2 max-h-[110%] w-auto object-contain mix-blend-multiply opacity-85 z-0" />
                                            )}
                                            {images.ttd && (
                                                <img src={images.ttd} alt="Tanda Tangan" class="max-h-full max-w-full object-contain mix-blend-multiply relative z-10" />
                                            )}
                                        </div>

                                        <p class="font-semibold underline px-1 inline-block" style={{ fontSize: '11pt' }}>{formData.penandatanganNama || '...'}</p>
                                        <p class="text-xs text-black-700">NIK. {formData.penandatanganNIK || '...'}</p>
                                    </div>
                                </div>
                            </div>

                            <FooterElement />
                        </div>

                        {/* HALAMAN BERIKUTNYA: LAMPIRAN FOTO DOKUMENTASI (GENERATED DYNAMICALLY) */}
                        {images.dokumentasi && images.dokumentasi.map((doc, idx) => (
                            <div key={idx} class="page-break relative bg-white flex flex-col font-sans text-black shrink-0 shadow-2xl print:shadow-none" style={{ width: '210mm', height: '297mm', boxSizing: 'border-box' }}>

                                <KopSuratElement />

                                <div class="absolute left-[20mm] right-[20mm] flex flex-col items-center justify-center z-10" style={contentAreaStyle}>
                                    <h2 class="text-center font-bold mb-6 underline uppercase tracking-wider text-base shrink-0">LAMPIRAN DOKUMENTASI KEGIATAN</h2>

                                    <div class="w-full flex-1 border-4 border-gray-100 p-2 shadow-sm bg-white flex items-center justify-center overflow-hidden">
                                        <img src={doc} alt={`Lampiran Dokumentasi ${idx + 1}`} class="max-w-full max-h-full w-auto h-auto object-contain object-center" />
                                    </div>
                                    <p class="text-center text-xs text-gray-500 mt-2 italic">Gambar {idx + 1}: Dokumentasi Acara {formData.kegiatan}</p>
                                </div>

                                <FooterElement />
                            </div>
                        ))}

                    </div>
                </div>

            </main>
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);