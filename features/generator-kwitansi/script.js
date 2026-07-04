// script.js
// --- DOM Elements ---
const inputs = {
    no: document.getElementById('inp-no'),
    dari: document.getElementById('inp-dari'),
    nominal: document.getElementById('inp-nominal'),
    untuk: document.getElementById('inp-untuk'),
    tempat: document.getElementById('inp-tempat'),
    tanggal: document.getElementById('inp-tanggal'),
    penerima: document.getElementById('inp-penerima')
};

const outputs = {
    no: document.getElementById('out-no'),
    dari: document.getElementById('out-dari'),
    nominal: document.getElementById('out-nominal'),
    terbilang: document.getElementById('out-terbilang'),
    untuk: document.getElementById('out-untuk'),
    tempat: document.getElementById('out-tempat'),
    tanggal: document.getElementById('out-tanggal'),
    penerima: document.getElementById('out-penerima')
};

// --- Initialization ---
// Set today's date automatically
const today = new Date();
inputs.tanggal.valueAsDate = today;

// Format Date ID
function formatDateID(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

// Format Currency
function formatCurrency(number) {
    if (isNaN(number) || number === '') return '0,-';
    return new Intl.NumberFormat('id-ID').format(number) + ',-';
}

// --- Terbilang (Number to Words ID) ---
function terbilang(angka) {
    angka = Math.abs(parseInt(angka, 10));
    if (isNaN(angka)) return '';
    if (angka === 0) return 'Nol Rupiah';

    const huruf = ["", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh", "Delapan", "Sembilan", "Sepuluh", "Sebelas"];
    
    function convert(n) {
        if (n < 12) {
            return huruf[n];
        } else if (n < 20) {
            return convert(n - 10) + " Belas";
        } else if (n < 100) {
            return convert(Math.floor(n / 10)) + " Puluh " + convert(n % 10);
        } else if (n < 200) {
            return "Seratus " + convert(n - 100);
        } else if (n < 1000) {
            return convert(Math.floor(n / 100)) + " Ratus " + convert(n % 100);
        } else if (n < 2000) {
            return "Seribu " + convert(n - 1000);
        } else if (n < 1000000) {
            return convert(Math.floor(n / 1000)) + " Ribu " + convert(n % 1000);
        } else if (n < 1000000000) {
            return convert(Math.floor(n / 1000000)) + " Juta " + convert(n % 1000000);
        } else if (n < 1000000000000) {
            return convert(Math.floor(n / 1000000000)) + " Milyar " + convert(n % 1000000000);
        } else if (n < 1000000000000000) {
            return convert(Math.floor(n / 1000000000000)) + " Triliun " + convert(n % 1000000000000);
        }
        return "";
    }

    let hasil = convert(angka).replace(/\s+/g, ' ').trim();
    return hasil + " Rupiah";
}

// --- Sync Function ---
function syncData() {
    outputs.no.textContent = inputs.no.value || '...';
    outputs.dari.textContent = inputs.dari.value || '...';
    
    const nom = parseInt(inputs.nominal.value, 10);
    outputs.nominal.textContent = formatCurrency(nom);
    outputs.terbilang.textContent = terbilang(nom);

    outputs.untuk.textContent = inputs.untuk.value || '...';
    outputs.tempat.textContent = inputs.tempat.value || '...';
    outputs.tanggal.textContent = formatDateID(inputs.tanggal.value) || '...';
    outputs.penerima.textContent = inputs.penerima.value || '...';
}

// --- Event Listeners ---
Object.values(inputs).forEach(input => {
    input.addEventListener('input', syncData);
});

// Initial Sync
syncData();

// --- Download Logic ---
const btnDownloadJpg = document.getElementById('btn-download-jpg');
const btnDownloadPdf = document.getElementById('btn-download-pdf');
const kwitansiPaper = document.getElementById('kwitansi-paper');

if (btnDownloadJpg) {
    btnDownloadJpg.addEventListener('click', async () => {
        btnDownloadJpg.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Memproses...`;
        btnDownloadJpg.disabled = true;
        
        try {
            const canvas = await html2canvas(kwitansiPaper, { scale: 2 });
            const imgData = canvas.toDataURL('image/jpeg', 0.95);
            const link = document.createElement('a');
            link.download = `Kwitansi_${inputs.no.value}.jpg`;
            link.href = imgData;
            link.click();
        } catch (error) {
            console.error('Error generating JPG', error);
            alert('Gagal membuat JPG.');
        } finally {
            btnDownloadJpg.innerHTML = `<i class="fa-solid fa-image"></i> Unduh JPG`;
            btnDownloadJpg.disabled = false;
        }
    });
}

if (btnDownloadPdf) {
    btnDownloadPdf.addEventListener('click', async () => {
        btnDownloadPdf.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Memproses...`;
        btnDownloadPdf.disabled = true;
        
        try {
            const canvas = await html2canvas(kwitansiPaper, { scale: 2 });
            const imgData = canvas.toDataURL('image/jpeg', 0.95);
            
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF({
                orientation: 'l',
                unit: 'px',
                format: [canvas.width, canvas.height]
            });
            
            pdf.addImage(imgData, 'JPEG', 0, 0, canvas.width, canvas.height);
            pdf.save(`Kwitansi_${inputs.no.value}.pdf`);
        } catch (error) {
            console.error('Error generating PDF', error);
            alert('Gagal membuat PDF.');
        } finally {
            btnDownloadPdf.innerHTML = `<i class="fa-solid fa-file-pdf"></i> Unduh PDF`;
            btnDownloadPdf.disabled = false;
        }
    });
}
