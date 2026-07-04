const { useState, useEffect, useRef } = React;

        // Komponen WYSIWYG Quill
        const QuillEditor = ({ value, onChange }) => {
            const editorRef = useRef(null);
            const quillInstance = useRef(null);

            useEffect(() => {
                if (!quillInstance.current && editorRef.current) {
                    quillInstance.current = new Quill(editorRef.current, {
                        theme: 'snow',
                        placeholder: 'Tuliskan catatan kasar/rincian kegiatan Anda di sini...',
                        modules: {
                            table: true,
                            toolbar: [
                                [{ 'header': [1, 2, 3, false] }, { 'size': ['small', false, 'large', 'huge'] }],
                                ['bold', 'italic', 'underline'],
                                [{ 'list': 'ordered'}, { 'list': 'bullet' }],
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

        const App = () => {
            const [isGenerating, setIsGenerating] = useState(false);
            const [isGeneratingAI, setIsGeneratingAI] = useState(false);
            const [wysiwygContent, setWysiwygContent] = useState('');

            const [images, setImages] = useState({
                kopSurat: null,
                footerImage: null,
                ttd: null
            });

            // State dinamis penuh
            const [data, setData] = useState({
                enableLampiran: false,
                // --- Metadata Umum ---
                nomorSurat: "001/HRD/PT-TDS/XII/2024",
                tanggalSurat: "Jakarta, 30 Desember 2024",
                
                lampiran: "-",
                perihal: "Undangan Rapat Tahunan",
                tujuanSapaan: "Kepada Yth,",
                tujuanNama: "Seluruh Karyawan",
                tujuanLokasi: "Tempat",
                
                // --- Tambahan Rapat ---
                tembusan: "1. Direktur Utama PT. TDS\n2. Manajer Operasional\n3. Arsip",

                // --- Penandatangan ---
                penandatanganJabatan: "Manajer HRD,",
                penandatanganNama: "Budi Santoso, S.E.",
                penandatanganNidn: "NIK. 123456789",
                
                // --- Lampiran ---
                lampiranJudulHeader: "Lampiran",
                lampiranJudulUtama: "DAFTAR PESERTA RAPAT TAHUNAN\nPT. TEKNOLOGI DIGITAL SEJAHTERA",
                
                members: [
                    { nama: "Budi Santoso", idType: "NIK", idNumber: "123456789", jabatan: "Manajer HRD" },
                    { nama: "Andi Saputra", idType: "NIK", idNumber: "987654321", jabatan: "Staf IT" }
                ]
            });

            const handleImageUpload = (e, type) => {
                const file = e.target.files[0];
                if (file) {
                    const imageUrl = URL.createObjectURL(file);
                    setImages(prev => ({ ...prev, [type]: imageUrl }));
                }
            };

            useEffect(() => {
                lucide.createIcons();
            });

            const handleDownloadPDF = async () => {
                setIsGenerating(true);
                const element = document.getElementById('pdf-content');
                
                element.classList.add('exporting-pdf');
                const safeFileName = data.nomorSurat.replace(/\//g, '_');
                const typeName = data.jenisSurat === 'umum' ? 'Surat_Umum' : 'Surat_Tugas';

                const opt = {
                    margin:       0,
                    filename:     `${typeName}_${safeFileName}.pdf`,
                    image:        { type: 'jpeg', quality: 1 },
                    html2canvas:  { scale: 2, useCORS: true, scrollY: 0 },
                    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' },
                    pagebreak:    { mode: 'css', before: '.page-break' }
                };

                try {
                    await html2pdf().set(opt).from(element).save();
                } catch(err) {
                    console.error("Gagal membuat PDF:", err);
                    alert("Terjadi kesalahan saat membuat PDF.");
                } finally {
                    element.classList.remove('exporting-pdf');
                    setIsGenerating(false);
                }
            };

            const handleGenerateAI = async () => {
                if (!wysiwygContent || wysiwygContent.trim() === '<p><br></p>') {
                    alert("Harap tuliskan catatan kasar Anda terlebih dahulu di dalam kotak teks!");
                    return;
                }
                
                setIsGeneratingAI(true);
                
                try {
                    const response = await fetch('../../api/api_gemini_surat.php', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            perihal: data.perihal,
                            catatan: wysiwygContent
                        })
                    });
                    
                    const result = await response.json();
                    
                    if (result.success) {
                        setWysiwygContent(result.data);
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

            const handleChange = (e) => {
                const { name, value } = e.target;
                setData(prev => ({ ...prev, [name]: value }));
            };

            // Handlers Rincian
            // (Removed rincian handlers as we use wysiwyg now)

            // Handlers Anggota (Lampiran)
            const handleMemberChange = (index, field, value) => {
                const newMembers = [...data.members];
                newMembers[index][field] = value;
                setData(prev => ({ ...prev, members: newMembers }));
            };
            const addMember = () => setData(prev => ({ ...prev, members: [...prev.members, { nama: "", idType: "NIM", idNumber: "", jabatan: "Anggota" }] }));
            const removeMember = (index) => setData(prev => ({ ...prev, members: data.members.filter((_, i) => i !== index) }));

            // Chunking Lampiran
            const ITEMS_PER_PAGE = 10;
            const memberChunks = [];
            for (let i = 0; i < data.members.length; i += ITEMS_PER_PAGE) {
                memberChunks.push(data.members.slice(i, i + ITEMS_PER_PAGE));
            }
            if (memberChunks.length === 0) memberChunks.push([]);

            // ==== RENDER COMPONENTS ====
            const renderKopSurat = () => (
                <div className="w-full mb-6">
                    {images.kopSurat ? (
                        <img src={images.kopSurat} alt="Kop Surat" className="w-full h-auto object-contain" />
                    ) : (
                        <div className="w-full h-[100px] bg-gray-100 border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 text-sm">
                            <span>Area Kop Surat</span>
                            <span className="text-[10px]">(Upload gambar di panel kiri)</span>
                        </div>
                    )}
                </div>
            );

            const renderFooter = () => (
                <div className="mt-auto pt-8 w-full shrink-0">
                    {images.footerImage ? (
                        <img src={images.footerImage} alt="Footer" className="w-full h-auto object-contain" />
                    ) : (
                        <div className="w-full h-[20px] bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 text-[10px]">
                            Area Footer Opsional
                        </div>
                    )}
                </div>
            );

            const renderTandaTangan = () => (
                <div className="mt-8 flex justify-between items-end" style={{ pageBreakInside: 'avoid' }}>
                    <div className="w-1/2 text-[10pt] leading-tight pb-4">
                        {data.jenisSurat === 'rapat' && data.tembusan && (
                            <div>
                                <p>Tembusan :</p>
                                <div className="whitespace-pre-wrap">{data.tembusan}</div>
                            </div>
                        )}
                    </div>
                    <div className="text-left" style={{ width: "220px" }}>
                        <p>{data.penandatanganJabatan}</p>
                        
                        <div className="h-[80px] w-full relative mt-2 mb-2 flex justify-start items-center">
                            {images.ttd ? (
                                <img src={images.ttd} alt="TTD" className="absolute z-10 max-w-[200px] max-h-[140px] object-contain mix-blend-multiply" style={{ left: '-20px' }} />
                            ) : (
                                <div className="absolute inset-0 flex items-center justify-center opacity-10 rotate-[-15deg] pointer-events-none">
                                    <span className="text-xs border border-gray-400 p-1">Tempat TTD & Cap</span>
                                </div>
                            )}
                        </div>
                        
                        <p className="font-bold underline">{data.penandatanganNama}</p>
                        <p>{data.penandatanganNidn}</p>
                    </div>
                </div>
            );

            // Tampilan Surat (Umum/Tugas/Rapat Konsolidasi)
            const renderSuratUmum = () => (
                <div className="text-[11pt] space-y-4">
                    {/* Header Surat (Nomor, Lampiran, Tanggal) */}
                    <div className="flex justify-between items-start">
                        <div className="space-y-0.5">
                            <div className="grid grid-cols-[70px_10px_1fr]">
                                <div>No</div><div>:</div><div>{data.nomorSurat}</div>
                            </div>
                            <div className="grid grid-cols-[70px_10px_1fr]">
                                <div>Lampiran</div><div>:</div><div>{data.lampiran}</div>
                            </div>
                            <div className="grid grid-cols-[70px_10px_1fr]">
                                <div>Perihal</div><div>:</div><div className="font-bold">{data.perihal}</div>
                            </div>
                        </div>
                        <div className="text-right whitespace-pre leading-tight shrink-0 pl-4">
                            {data.tanggalSurat.split('\n').map((line, idx) => (
                                <div key={idx} className={idx === 0 ? "underline" : "pr-4"}>{line}</div>
                            ))}
                        </div>
                    </div>

                    {/* Tujuan */}
                    <div className="leading-tight mt-6 pl-[80px]">
                        <p>{data.tujuanSapaan}</p>
                        <p className="font-bold">{data.tujuanNama}</p>
                        <p>di</p>
                        <p className="pl-8">{data.tujuanLokasi}</p>
                    </div>

                    {/* Isi Surat */}
                    <div className="text-justify leading-relaxed mt-4 pl-[80px]">
                        <div className="mb-4">
                            <p className="italic">Assalamualaikum Wr. Wb.</p>
                        </div>
                        
                        <div 
                            className="flex-1 overflow-hidden leading-relaxed custom-html-content"
                            dangerouslySetInnerHTML={{ __html: wysiwygContent || '<p class="text-gray-400 italic mt-10">...Konten Surat Resmi akan muncul di sini...</p>' }}
                        ></div>
                        
                        <div className="leading-tight mt-8">
                            <p className="italic">Nasrun Minallah wa-Fathun Qorib</p>
                            <p className="italic">Wassalamualaikum Wr. Wb.</p>
                        </div>
                    </div>
                </div>
            );


                        return (
                <div className="flex flex-col md:flex-row h-screen overflow-hidden bg-transparent text-gray-800">
                    
                    {/* ===== PANEL KIRI: FORM ===== */}
                    <div className="w-full md:w-[450px] lg:w-[500px] bg-white/80 backdrop-blur-xl border-r border-black/10 shadow-2xl z-10 flex flex-col no-print shrink-0 text-gray-800">
                        
                        {/* Header Panel */}
                        <div className="bg-white/50 p-5 shrink-0 shadow-sm z-20 border-b border-black/10">
                            <h1 className="text-xl font-black bg-gradient-to-r from-orange-400 to-amber-600 bg-clip-text text-transparent mb-1 flex items-center gap-2">
                                <i data-lucide="file-text" className="w-6 h-6 text-orange-500"></i>
                                Generator Surat Universal
                            </h1>
                            <p className="text-sm text-gray-600">Buat Surat Tugas / Umum beserta Lampirannya</p>
                        </div>
                        
                        <div className="flex gap-2 p-4 shrink-0 bg-white/50 border-b border-black/10">
                            <button onClick={handleDownloadPDF} disabled={isGenerating} className="flex-1 bg-gradient-to-r from-orange-500 to-amber-600 text-white p-3 rounded-xl flex justify-center items-center gap-2 hover:from-orange-400 hover:to-amber-500 font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-orange-500/20 active:scale-95">
                                <i data-lucide={isGenerating ? "loader-2" : "download"} className={`w-5 h-5 ${isGenerating ? "animate-spin" : ""}`}></i>
                                {isGenerating ? "Memproses PDF..." : "Download PDF"}
                            </button>
                            <button onClick={() => window.print()} className="bg-slate-800 text-white p-3 rounded-xl flex justify-center items-center gap-2 hover:bg-slate-900 transition-colors shadow-lg active:scale-95" title="Print Langsung">
                                <i data-lucide="printer" className="w-5 h-5"></i>
                            </button>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto p-5 space-y-6 custom-scrollbar">
                            


                            {/* 1. Header & Gambar */}
                            <div className="space-y-4">
                                <h2 className="font-bold text-gray-700 border-b border-gray-200 pb-2 flex items-center gap-2">
                                    <i data-lucide="image" className="w-4 h-4 text-orange-400"></i> 1. Pengaturan Kop & Gambar
                                </h2>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1">Kop Surat (Header)</label>
                                        <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'kopSurat')} className="w-full border border-gray-300 bg-white/50 rounded-lg p-1 text-[10px] text-gray-700 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-xs file:bg-orange-500 file:text-white hover:file:bg-orange-400" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1">Footer / Bawah (Opsional)</label>
                                        <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'footerImage')} className="w-full border border-gray-300 bg-white/50 rounded-lg p-1 text-[10px] text-gray-700 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-xs file:bg-orange-500 file:text-white hover:file:bg-orange-400" />
                                    </div>
                                </div>
                            </div>

                            {/* 2. Metadata Surat */}
                            <div className="space-y-4">
                                <h2 className="font-bold text-gray-700 border-b border-gray-200 pb-2 flex items-center gap-2">
                                    <i data-lucide="list" className="w-4 h-4 text-orange-400"></i> 2. Identitas Surat
                                </h2>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1">Nomor Surat</label>
                                        <input type="text" name="nomorSurat" value={data.nomorSurat} onChange={handleChange} className="w-full border border-gray-300 bg-white/50 rounded-lg p-2 text-sm text-gray-800 focus:border-orange-500 outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1">Tanggal Surat</label>
                                        <textarea name="tanggalSurat" value={data.tanggalSurat} onChange={handleChange} rows="2" className="w-full border border-gray-300 bg-white/50 rounded-lg p-2 text-sm text-gray-800 focus:border-orange-500 outline-none leading-tight"></textarea>
                                    </div>
                                </div>



                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-xs font-semibold text-gray-600 mb-1">Lampiran</label>
                                                <input type="text" name="lampiran" value={data.lampiran} onChange={handleChange} className="w-full border border-gray-300 bg-white/50 rounded-lg p-2 text-sm text-gray-800 focus:border-orange-500 outline-none" />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-semibold text-gray-600 mb-1">Perihal</label>
                                                <input type="text" name="perihal" value={data.perihal} onChange={handleChange} className="w-full border border-gray-300 bg-white/50 rounded-lg p-2 text-sm text-gray-800 focus:border-orange-500 outline-none" />
                                            </div>
                                        </div>


                                        <div className="border border-orange-200 p-4 rounded-xl bg-orange-50/50">
                                            <label className="block text-xs font-bold text-orange-500 mb-3">Tujuan Surat</label>
                                            <div className="space-y-3">
                                                <input type="text" name="tujuanSapaan" value={data.tujuanSapaan} onChange={handleChange} placeholder="Kepada Yth," className="w-full border border-gray-300 bg-white/50 rounded-lg p-2 text-sm text-gray-800 focus:border-orange-500 outline-none" />
                                                <input type="text" name="tujuanNama" value={data.tujuanNama} onChange={handleChange} placeholder="Nama Instansi/Orang" className="w-full border border-gray-300 bg-white/50 rounded-lg p-2 text-sm font-semibold text-gray-800 focus:border-orange-500 outline-none" />
                                                <div className="flex items-center gap-3">
                                                    <span className="text-sm text-gray-500">di</span>
                                                    <input type="text" name="tujuanLokasi" value={data.tujuanLokasi} onChange={handleChange} placeholder="Lokasi (Tempat)" className="flex-1 border border-gray-300 bg-white/50 rounded-lg p-2 text-sm text-gray-800 focus:border-orange-500 outline-none" />
                                                </div>
                                            </div>
                                        </div>
                            </div>

                            {/* 3. Isi Surat Utama */}
                            <div className="space-y-4">
                                <h2 className="font-bold text-gray-700 border-b border-gray-200 pb-2 flex items-center gap-2">
                                    <i data-lucide="align-left" className="w-4 h-4 text-orange-400"></i> 3. Redaksi Isi Surat
                                </h2>
                                
                                <div>
                                    <p className="text-xs text-gray-500 mb-3 leading-relaxed">
                                        Tuliskan catatan kasar instruksi surat Anda. Lalu klik tombol <strong>Generate dengan AI</strong>.
                                    </p>
                                    <QuillEditor value={wysiwygContent} onChange={setWysiwygContent} />
                                </div>
                                
                                <button onClick={handleGenerateAI} disabled={isGeneratingAI} className="w-full bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white font-bold py-3 rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50">
                                    {isGeneratingAI ? (
                                        <><i data-lucide="loader-2" className="w-5 h-5 animate-spin"></i> Mengolah Surat...</>
                                    ) : (
                                        <><i data-lucide="sparkles" className="w-5 h-5"></i> Generate dengan AI</>
                                    )}
                                </button>

                                        <div className="mt-4">
                                            <label className="block text-xs font-semibold text-gray-600 mb-1">Tembusan (Opsional)</label>
                                            <textarea name="tembusan" value={data.tembusan} onChange={handleChange} rows="3" className="w-full border border-gray-300 bg-white/50 rounded-lg p-2 text-sm text-gray-800 focus:border-orange-500 outline-none whitespace-pre-wrap"></textarea>
                                        </div>
                            </div>

                            {/* 4. Penandatangan */}
                            <div className="space-y-4">
                                <h2 className="font-bold text-gray-700 border-b border-gray-200 pb-2 flex items-center gap-2">
                                    <i data-lucide="pen-tool" className="w-4 h-4 text-orange-400"></i> 4. Data Penandatangan
                                </h2>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">Upload Scan TTD & Cap (Background Transparan)</label>
                                    <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'ttd')} className="w-full border border-gray-300 bg-white/50 rounded-lg p-1.5 text-sm text-gray-700 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-xs file:bg-orange-500 file:text-white hover:file:bg-orange-400" />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1">Jabatan (Mis: Ketua Prodi)</label>
                                        <input type="text" name="penandatanganJabatan" value={data.penandatanganJabatan} onChange={handleChange} className="w-full border border-gray-300 bg-white/50 rounded-lg p-2 text-sm text-gray-800 focus:border-orange-500 outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1">Nama Lengkap</label>
                                        <input type="text" name="penandatanganNama" value={data.penandatanganNama} onChange={handleChange} className="w-full border border-gray-300 bg-white/50 rounded-lg p-2 text-sm font-bold text-gray-800 focus:border-orange-500 outline-none" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-600 mb-1">Keterangan ID (NIDN/NIP/NBM)</label>
                                    <input type="text" name="penandatanganNidn" value={data.penandatanganNidn} onChange={handleChange} className="w-full border border-gray-300 bg-white/50 rounded-lg p-2 text-sm text-gray-800 focus:border-orange-500 outline-none" />
                                </div>
                            </div>

                            {/* 5. Lampiran Data Anggota */}
                            <div className="space-y-4">
                                <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                                    <h2 className="font-bold text-gray-700 flex items-center gap-2">
                                        <i data-lucide="paperclip" className="w-4 h-4 text-orange-400"></i> 5. Pembuat Halaman Lampiran
                                    </h2>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold text-gray-500">Nonaktif</span>
                                        <button 
                                            onClick={() => setData(prev => ({...prev, enableLampiran: !prev.enableLampiran}))}
                                            className={`w-10 h-5 rounded-full relative transition-colors ${data.enableLampiran ? 'bg-orange-500' : 'bg-gray-300'}`}
                                        >
                                            <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${data.enableLampiran ? 'translate-x-5' : ''}`}></span>
                                        </button>
                                        <span className="text-xs font-bold text-orange-600">Aktif</span>
                                    </div>
                                </div>
                                
                                {data.enableLampiran && (
                                    <>
                                
                                <div className="grid gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1">Header Kiri Atas Lampiran</label>
                                        <input type="text" name="lampiranJudulHeader" value={data.lampiranJudulHeader} onChange={handleChange} className="w-full border border-gray-300 bg-white/50 rounded-lg p-2 text-sm text-gray-800 focus:border-orange-500 outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-600 mb-1">Judul Utama Lampiran (Tengah)</label>
                                        <textarea name="lampiranJudulUtama" value={data.lampiranJudulUtama} onChange={handleChange} rows="3" className="w-full border border-gray-300 bg-white/50 rounded-lg p-2 text-sm text-center font-bold uppercase text-gray-800 focus:border-orange-500 outline-none"></textarea>
                                    </div>
                                </div>

                                <div className="space-y-3 bg-white/30 p-3 border border-gray-200 rounded-xl">
                                    <label className="block text-xs font-bold text-gray-700">Daftar Data/Peserta/Anggota:</label>
                                    {data.members.map((member, index) => (
                                        <div key={index} className="border border-gray-200 rounded-lg p-3 relative bg-white/80 shadow-sm">
                                            <button onClick={() => removeMember(index)} className="absolute top-3 right-3 text-red-400 hover:text-red-300 transition-colors" title="Hapus Data">
                                                <i data-lucide="trash-2" className="w-4 h-4"></i>
                                            </button>
                                            <div className="grid gap-3 pr-6">
                                                <input type="text" placeholder="Nama / Point Utama" value={member.nama} onChange={(e) => handleMemberChange(index, 'nama', e.target.value)} className="w-full border-b border-gray-300 bg-transparent px-1 py-1 text-sm font-semibold text-gray-800 outline-none focus:border-orange-400 placeholder-slate-500" />
                                                <div className="flex gap-3">
                                                    <input type="text" placeholder="Jenis (NIM/NIK)" value={member.idType} onChange={(e) => handleMemberChange(index, 'idType', e.target.value)} className="w-[100px] border-b border-gray-300 bg-transparent px-1 py-1 text-xs outline-none text-orange-500 focus:border-orange-400 placeholder-slate-500" />
                                                    <input type="text" placeholder="Nomor Induk" value={member.idNumber} onChange={(e) => handleMemberChange(index, 'idNumber', e.target.value)} className="flex-1 border-b border-gray-300 bg-transparent px-1 py-1 text-xs outline-none text-gray-700 focus:border-orange-400 placeholder-slate-500" />
                                                </div>
                                                <input type="text" placeholder="Keterangan Tambahan / Jabatan" value={member.jabatan} onChange={(e) => handleMemberChange(index, 'jabatan', e.target.value)} className="w-full border-b border-gray-300 bg-transparent px-1 py-1 text-xs outline-none text-gray-700 focus:border-orange-400 placeholder-slate-500" />
                                            </div>
                                        </div>
                                    ))}
                                        <button onClick={addMember} className="w-full py-3 border-2 border-dashed border-gray-300 bg-white/50 text-orange-500 rounded-lg font-bold text-sm hover:bg-orange-50/50 transition-colors flex justify-center items-center gap-2 mt-2 hover:border-orange-400">
                                            <i data-lucide="plus" className="w-4 h-4"></i> Tambah Data Lampiran
                                        </button>
                                    </div>
                                    </>
                                )}
                            </div>
                            
                            <div className="pb-10"></div>
                        </div>
                    </div>

                    {/* ===== PANEL KANAN: PREVIEW DOKUMEN ===== */}
                    <div className="flex-1 bg-transparent overflow-y-auto print-container p-4 lg:p-8 flex flex-col items-center gap-8">
                        
                        <div id="pdf-content" className="flex flex-col gap-8 w-[210mm]">
                            
                            {/* HALAMAN 1: SURAT UTAMA */}
                            <div className="a4-paper relative">
                                <div className="flex-1">
                                    {renderKopSurat()}

                                    {/* RENDER SURAT */}
                                    {renderSuratUmum()}

                                    {renderTandaTangan()}
                                </div>
                                {renderFooter()}
                            </div>

                            {/* HALAMAN 2+: LAMPIRAN (Auto-Chunking) */}
                            {data.enableLampiran && data.members.length > 0 && memberChunks.map((chunk, chunkIndex) => (
                                <div key={`lampiran-${chunkIndex}`} className="a4-paper page-break relative">
                                    <div className="flex-1">
                                        {renderKopSurat()}

                                        {/* Header Lampiran */}
                                        <div className="text-[11pt] mb-6">
                                            <div className="grid grid-cols-[160px_10px_1fr]">
                                                <div>{data.lampiranJudulHeader}</div>
                                                <div></div>
                                                <div>{chunkIndex > 0 ? "(Lanjutan)" : ""}</div>
                                            </div>
                                            <div className="grid grid-cols-[160px_10px_1fr]">
                                                <div>Nomor</div><div>:</div><div>{data.nomorSurat}</div>
                                            </div>
                                            <div className="grid grid-cols-[160px_10px_1fr]">
                                                <div>Tanggal</div><div>:</div><div>{data.tanggalSurat.split('\n')[0]}</div>
                                            </div>
                                        </div>

                                        {/* Judul Lampiran */}
                                        <div className="text-center font-bold text-[11pt] mb-8 leading-relaxed whitespace-pre-wrap uppercase">
                                            {data.lampiranJudulUtama}
                                        </div>

                                        {/* List Anggota */}
                                        <div className="text-[11pt] space-y-4">
                                            {chunk.map((member, idx) => {
                                                const actualIndex = (chunkIndex * ITEMS_PER_PAGE) + idx + 1;
                                                return (
                                                    <div key={idx} className="grid grid-cols-[30px_100px_10px_1fr] mb-2" style={{ pageBreakInside: 'avoid' }}>
                                                        <div>{actualIndex}.</div>
                                                        <div>Nama</div><div>:</div>
                                                        <div className="font-semibold">{member.nama}</div>

                                                        {member.idType ? (
                                                            <>
                                                                <div></div>
                                                                <div>{member.idType}</div><div>:</div>
                                                                <div>{member.idNumber}</div>
                                                            </>
                                                        ) : <div className="hidden"></div>}

                                                        {member.jabatan ? (
                                                            <>
                                                                <div></div>
                                                                <div>Keterangan</div><div>:</div>
                                                                <div>{member.jabatan}</div>
                                                            </>
                                                        ) : <div className="hidden"></div>}
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        {/* Tanda Tangan Lampiran */}
                                        {chunkIndex === memberChunks.length - 1 && (
                                            <div className="mt-12">
                                                {renderTandaTangan()}
                                            </div>
                                        )}
                                    </div>
                                    {renderFooter()}
                                </div>
                            ))}

                        </div>
                    </div>
                </div>
            );
        };

        const root = ReactDOM.createRoot(document.getElementById('root'));
        root.render(<App />);