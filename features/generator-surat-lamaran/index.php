<?php require_once '../../auth/check_auth.php'; ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Generator Surat Lamaran - Mekari Sign Style</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Library untuk convert HTML ke PDF -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
    <style>
        /* Pengaturan spesifik untuk kertas A4 dan font */
        body {
            background-color: #f3f4f6;
            font-family: Arial, Helvetica, sans-serif;
        }
        #document-container {
            /* Standard A4 dimensions in mm */
            width: 210mm;
            min-height: 297mm;
            background: white;
            margin: 0 auto;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
            position: relative;
            /* Inner padding to act as document margins */
            padding: 20mm 20mm 20mm 20mm;
            box-sizing: border-box;
        }
        .doc-text {
            font-size: 11pt; /* Standar ukuran surat */
            line-height: 1.4;
            color: #000;
        }
        
        /* Hide scrollbar for clean look in form area */
        .no-scrollbar::-webkit-scrollbar {
            display: none;
        }
        .no-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
        }
    </style>
</head>
<body class="flex flex-col md:flex-row h-screen overflow-hidden">

    <!-- BAGIAN KIRI: FORM INPUT -->
    <div class="w-full md:w-1/3 bg-white h-full border-r shadow-lg flex flex-col z-10">
        <div class="p-5 border-b bg-green-50 flex justify-between items-center">
            <div class="flex items-center gap-3">
                <a href="../../dashboard" class="text-gray-500 hover:text-green-600 transition-colors" title="Kembali ke Dashboard">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
                </a>
                <h1 class="text-xl font-bold text-gray-800">Editor Surat</h1>
            </div>
            <div class="flex space-x-2">
                <button onclick="downloadWord()" class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-3 rounded shadow transition-colors flex items-center text-sm" title="Unduh Word">
                    <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                    Word
                </button>
                <button onclick="downloadPDF()" class="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-3 rounded shadow transition-colors flex items-center text-sm" title="Unduh PDF">
                    <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                    PDF
                </button>
            </div>
        </div>
        
        <div class="p-5 overflow-y-auto no-scrollbar flex-grow">
            <form id="dataForm" class="space-y-6">
                <!-- Info Surat -->
                <div>
                    <h2 class="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Informasi Surat</h2>
                    <div class="space-y-3">
                        <div>
                            <label class="block text-xs font-medium text-gray-700">Tempat</label>
                            <input type="text" id="in_tempat" value="Jakarta" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 text-sm focus:border-green-500 focus:ring-green-500">
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-700">Tanggal</label>
                            <input type="text" id="in_tanggal" value="20 September 2026" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 text-sm focus:border-green-500 focus:ring-green-500">
                        </div>
                    </div>
                </div>

                <hr>

                <!-- Info Penerima -->
                <div>
                    <h2 class="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Tujuan Surat</h2>
                    <div class="space-y-3">
                        <div>
                            <label class="block text-xs font-medium text-gray-700">Nama Penerima</label>
                            <input type="text" id="in_penerima_nama" value="HRD Manager" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 text-sm focus:border-green-500 focus:ring-green-500">
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-700">Nama Perusahaan</label>
                            <input type="text" id="in_perusahaan_nama" value="PT Teknologi Nusantara Jaya" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 text-sm focus:border-green-500 focus:ring-green-500">
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-700">Alamat Perusahaan</label>
                            <textarea id="in_perusahaan_alamat" rows="2" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 text-sm focus:border-green-500 focus:ring-green-500">Jl. Jend. Sudirman No. 123, Senayan, Kebayoran Baru, Jakarta Selatan 12190</textarea>
                        </div>
                    </div>
                </div>

                <hr>

                <!-- Data Diri -->
                <div>
                    <h2 class="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Data Diri (Pelamar)</h2>
                    <div class="space-y-3">
                        <div>
                            <label class="block text-xs font-medium text-gray-700">Nama Lengkap</label>
                            <input type="text" id="in_diri_nama" value="Ahmad Budi Santoso" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 text-sm focus:border-green-500 focus:ring-green-500">
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-700">Tempat, Tanggal Lahir</label>
                            <input type="text" id="in_diri_ttl" value="Jakarta, 15 Agustus 1999" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 text-sm focus:border-green-500 focus:ring-green-500">
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-700">Alamat Lengkap</label>
                            <input type="text" id="in_diri_alamat" value="Jl. Merdeka Raya Blok B No. 45, RT 03/RW 08, Gambir, Jakarta Pusat" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 text-sm focus:border-green-500 focus:ring-green-500">
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-700">Nomor Telepon</label>
                            <input type="text" id="in_diri_telp" value="0812-3456-7890" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 text-sm focus:border-green-500 focus:ring-green-500">
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-700">Email</label>
                            <input type="text" id="in_diri_email" value="ahmad.budi@email.com" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 text-sm focus:border-green-500 focus:ring-green-500">
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-700">Pendidikan Terakhir</label>
                            <input type="text" id="in_diri_pendidikan" value="Universitas Indonesia" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 text-sm focus:border-green-500 focus:ring-green-500">
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-700">Jurusan</label>
                            <input type="text" id="in_diri_jurusan" value="S1 Ilmu Komputer" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 text-sm focus:border-green-500 focus:ring-green-500">
                        </div>
                    </div>
                </div>

                <hr>

                <!-- Isi Surat (Deskripsi) -->
                <div>
                    <h2 class="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Isi Surat (Deskripsi)</h2>
                    <div class="space-y-3">
                        <div>
                            <label class="block text-xs font-medium text-gray-700">Paragraf 1</label>
                            <textarea id="in_paragraf_1" rows="5" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 text-sm focus:border-green-500 focus:ring-green-500">Dengan surat ini, saya bermaksud mengajukan lamaran pekerjaan untuk posisi Software Engineer di PT Teknologi Nusantara Jaya. Saya merupakan lulusan S1 Ilmu Komputer dengan pengalaman bekerja di bidang pengembangan perangkat lunak selama 2 tahun. Saya memiliki kemampuan yang kuat dalam bahasa pemrograman modern, analisis sistem, serta terbiasa bekerja dalam lingkungan kolaboratif (Agile).</textarea>
                        </div>
                        <div>
                            <label class="block text-xs font-medium text-gray-700">Paragraf 2</label>
                            <textarea id="in_paragraf_2" rows="6" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 text-sm focus:border-green-500 focus:ring-green-500">Selain pengalaman kerja profesional, saya juga aktif berkontribusi dalam berbagai proyek open-source dan pernah menjadi Ketua Tim Developer Mahasiswa. Pengalaman tersebut tidak hanya meningkatkan keahlian teknis saya, tetapi juga membantu saya mengembangkan kemampuan pemecahan masalah yang kritis, komunikasi yang baik, serta kemampuan beradaptasi dengan teknologi baru secara cepat.</textarea>
                        </div>
                    </div>
                </div>

                <hr>

                <!-- Pengaturan -->
                <div>
                    <h2 class="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Pengaturan Tambahan</h2>
                    <div class="space-y-3">
                        <div>
                            <label class="block text-xs font-medium text-gray-700">Posisi Tanda Tangan</label>
                            <select id="in_posisi_ttd" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2 text-sm focus:border-green-500 focus:ring-green-500">
                                <option value="kiri">Kiri</option>
                                <option value="kanan">Kanan</option>
                            </select>
                        </div>
                    </div>
                </div>
            </form>
            <div class="pb-10"></div>
        </div>
    </div>

    <!-- BAGIAN KANAN: PREVIEW DOKUMEN A4 -->
    <div class="w-full md:w-2/3 bg-gray-200 h-full overflow-y-auto p-4 flex justify-center items-start">
        
        <!-- Wadah A4 -->
        <div id="document-container">
            
            <!-- ISI DOKUMEN -->
            <div class="doc-text space-y-[14px]">
                <!-- Tempat & Tanggal -->
                <div><span id="out_tempat">Jakarta</span>, <span id="out_tanggal">20 September 2026</span></div>
                
                <!-- Tujuan -->
                <div class="mt-[14px]">
                    Kepada Yth.<br>
                    Bapak/Ibu <span id="out_penerima_nama">HRD Manager</span><br>
                    <span id="out_perusahaan_nama_1">PT Teknologi Nusantara Jaya</span><br>
                    <span id="out_perusahaan_alamat" style="white-space: pre-wrap;">Jl. Jend. Sudirman No. 123, Senayan, Kebayoran Baru, Jakarta Selatan 12190</span>
                </div>

                <!-- Salam Buka -->
                <div class="mt-[24px]">Dengan hormat,</div>

                <div>Saya yang bertanda tangan di bawah ini:</div>

                <!-- Tabel Data Diri (Diubah ke elemen Table agar rapi di MS Word) -->
                <table class="w-full mt-[14px] mb-[16px] border-collapse">
                    <tr><td class="w-[160px] align-top py-[2px]">Nama</td><td class="w-[15px] align-top py-[2px]">:</td><td class="align-top py-[2px]"><span id="out_diri_nama">Ahmad Budi Santoso</span></td></tr>
                    <tr><td class="align-top py-[2px]">Tempat/Tanggal Lahir</td><td class="align-top py-[2px]">:</td><td class="align-top py-[2px]"><span id="out_diri_ttl">Jakarta, 15 Agustus 1999</span></td></tr>
                    <tr><td class="align-top py-[2px]">Alamat</td><td class="align-top py-[2px]">:</td><td class="align-top py-[2px]"><span id="out_diri_alamat">Jl. Merdeka Raya Blok B No. 45, RT 03/RW 08, Gambir, Jakarta Pusat</span></td></tr>
                    <tr><td class="align-top py-[2px]">No. Telepon</td><td class="align-top py-[2px]">:</td><td class="align-top py-[2px]"><span id="out_diri_telp">0812-3456-7890</span></td></tr>
                    <tr><td class="align-top py-[2px]">Email</td><td class="align-top py-[2px]">:</td><td class="align-top py-[2px]"><span id="out_diri_email">ahmad.budi@email.com</span></td></tr>
                    <tr><td class="align-top py-[2px]">Pendidikan Terakhir</td><td class="align-top py-[2px]">:</td><td class="align-top py-[2px]"><span id="out_diri_pendidikan">Universitas Indonesia</span></td></tr>
                    <tr><td class="align-top py-[2px]">Jurusan</td><td class="align-top py-[2px]">:</td><td class="align-top py-[2px]"><span id="out_diri_jurusan">S1 Ilmu Komputer</span></td></tr>
                </table>

                <!-- Paragraf 1 -->
                <div id="out_paragraf_1" class="text-justify whitespace-pre-wrap">Dengan surat ini, saya bermaksud mengajukan lamaran pekerjaan untuk posisi Software Engineer di PT Teknologi Nusantara Jaya. Saya merupakan lulusan S1 Ilmu Komputer dengan pengalaman bekerja di bidang pengembangan perangkat lunak selama 2 tahun. Saya memiliki kemampuan yang kuat dalam bahasa pemrograman modern, analisis sistem, serta terbiasa bekerja dalam lingkungan kolaboratif (Agile).</div>

                <!-- Paragraf 2 -->
                <div id="out_paragraf_2" class="text-justify whitespace-pre-wrap">Selain pengalaman kerja profesional, saya juga aktif berkontribusi dalam berbagai proyek open-source dan pernah menjadi Ketua Tim Developer Mahasiswa. Pengalaman tersebut tidak hanya meningkatkan keahlian teknis saya, tetapi juga membantu saya mengembangkan kemampuan pemecahan masalah yang kritis, komunikasi yang baik, serta kemampuan beradaptasi dengan teknologi baru secara cepat.</div>

                <!-- List Lampiran -->
                <div>
                    Sebagai bahan pertimbangan, saya lampirkan dokumen berikut:<br>
                    1. Daftar Riwayat Hidup (CV)<br>
                    2. Fotokopi Ijazah Terakhir<br>
                    3. Fotokopi Kartu Identitas<br>
                    4. Pas Foto Terbaru<br>
                    5. Surat Keterangan Pengalaman Kerja (jika ada)
                </div>

                <!-- Paragraf Penutup -->
                <div class="text-justify">
                    Saya berharap dapat diberikan kesempatan untuk mengikuti proses seleksi dan wawancara agar dapat menjelaskan lebih lanjut mengenai kemampuan dan motivasi saya untuk bergabung di <strong id="out_perusahaan_nama_4">PT Teknologi Nusantara Jaya</strong>.
                </div>

                <div>Atas perhatian dan kesempatan yang diberikan, saya ucapkan terima kasih.</div>

                <!-- Signature -->
                <div class="mt-[24px]">
                    <table style="width: 100%; border: none;">
                        <tr>
                            <td id="sig_space_left" style="width: 70%; display: none;"></td>
                            <td style="text-align: left; vertical-align: top;">
                                Hormat saya,<br><br><br><br><br>
                                (<span id="out_signature_nama">Ahmad Budi Santoso</span>)
                            </td>
                            <td id="sig_space_right" style="width: 70%;"></td>
                        </tr>
                    </table>
                </div>
            </div>

        </div>
    </div>

    <!-- Script untuk Live Update Data & Download PDF -->
    <script>
        // Mapping input ID to array of output IDs
        const fieldMapping = {
            'in_tempat': ['out_tempat'],
            'in_tanggal': ['out_tanggal'],
            'in_penerima_nama': ['out_penerima_nama'],
            'in_perusahaan_nama': ['out_perusahaan_nama_1', 'out_perusahaan_nama_4'],
            'in_perusahaan_alamat': ['out_perusahaan_alamat'],
            'in_diri_nama': ['out_diri_nama', 'out_signature_nama'],
            'in_diri_ttl': ['out_diri_ttl'],
            'in_diri_alamat': ['out_diri_alamat'],
            'in_diri_telp': ['out_diri_telp'],
            'in_diri_email': ['out_diri_email'],
            'in_diri_pendidikan': ['out_diri_pendidikan'],
            'in_diri_jurusan': ['out_diri_jurusan'],
            'in_paragraf_1': ['out_paragraf_1'],
            'in_paragraf_2': ['out_paragraf_2']
        };

        // Handle Posisi Tanda Tangan
        const inPosisiTtd = document.getElementById('in_posisi_ttd');
        if(inPosisiTtd) {
            inPosisiTtd.addEventListener('change', function(e) {
                const value = e.target.value;
                if(value === 'kanan') {
                    document.getElementById('sig_space_left').style.display = 'table-cell';
                    document.getElementById('sig_space_right').style.display = 'none';
                } else {
                    document.getElementById('sig_space_left').style.display = 'none';
                    document.getElementById('sig_space_right').style.display = 'table-cell';
                }
            });
        }

        // Initialize listener
        for (const [inputId, outputIds] of Object.entries(fieldMapping)) {
            const inputElement = document.getElementById(inputId);
            if(inputElement){
                inputElement.addEventListener('input', function(e) {
                    const value = e.target.value;
                    outputIds.forEach(outId => {
                        document.getElementById(outId).textContent = value;
                    });
                });
            }
        }

        // Setup PDF Download Function
        function downloadPDF() {
            const element = document.getElementById('document-container');
            
            // Konfigurasi html2pdf untuk A4 pas
            const opt = {
                margin:       0,
                filename:     'Surat_Lamaran_Kerja.pdf',
                image:        { type: 'jpeg', quality: 0.98 },
                html2canvas:  { scale: 2, useCORS: true, letterRendering: true },
                jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
            };

            // Tambahkan style smentara untuk memastikan render pdf sempurna (menghilangkan border/bayangan)
            element.style.boxShadow = 'none';

            // Eksekusi print
            html2pdf().set(opt).from(element).save().then(() => {
                // Kembalikan style seperti semula
                element.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)';
            });
        }

        // Setup Word Download Function
        function downloadWord() {
            const element = document.getElementById('document-container');
            
            // Simpan style sementara untuk menghindari border/bayangan masuk ke Word
            const originalShadow = element.style.boxShadow;
            element.style.boxShadow = 'none';

            // Menyiapkan Metadata Khusus MS Word agar format dan margin terbaca dengan baik
            const preHtml = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
            <head><meta charset='utf-8'><title>Surat Lamaran Kerja</title>
            <style>
                body { font-family: Arial, sans-serif; font-size: 11pt; line-height: 1.5; color: black; }
                .text-justify { text-align: justify; }
                .whitespace-pre-wrap { white-space: pre-wrap; }
                table { width: 100%; border-collapse: collapse; }
                td { vertical-align: top; }
            </style></head><body>`;
            
            const postHtml = "</body></html>";
            const html = preHtml + element.innerHTML + postHtml;

            // Kembalikan style bayangan di web
            element.style.boxShadow = originalShadow;

            // Buat file Blob (.doc)
            const blob = new Blob(['\ufeff', html], {
                type: 'application/msword'
            });
            
            // Trigger eksekusi unduh
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'Surat_Lamaran_Kerja.doc';
            
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    </script>
</body>
</html>

