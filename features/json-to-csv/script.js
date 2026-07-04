// script.js
const jsonInput = document.getElementById('json-input');
const convertBtn = document.getElementById('convert-btn');
const loadSampleBtn = document.getElementById('load-sample-btn');
const errorToast = document.getElementById('error-toast');
const errorMsg = document.getElementById('error-msg');

const emptyState = document.getElementById('empty-state');
const table = document.getElementById('preview-table');
const thead = document.getElementById('table-head');
const tbody = document.getElementById('table-body');
const rowCount = document.getElementById('row-count');

const exportCsvBtn = document.getElementById('export-csv-btn');
const exportExcelBtn = document.getElementById('export-excel-btn');

let currentData = null;
let headers = [];

const sampleData = [
    {
        "id": 101,
        "nama": "Andi Setiawan",
        "email": "andi@example.com",
        "departemen": "IT",
        "aktif": true
    },
    {
        "id": 102,
        "nama": "Budi Santoso",
        "email": "budi@example.com",
        "departemen": "Marketing",
        "aktif": false
    },
    {
        "id": 103,
        "nama": "Citra Kirana",
        "email": "citra@example.com",
        "departemen": "Finance",
        "aktif": true
    }
];

loadSampleBtn.addEventListener('click', () => {
    jsonInput.value = JSON.stringify(sampleData, null, 4);
    errorToast.classList.add('opacity-0');
});

function showError(msg) {
    errorMsg.textContent = msg;
    errorToast.classList.remove('opacity-0');
    setTimeout(() => {
        errorToast.classList.add('opacity-0');
    }, 3000);
}

convertBtn.addEventListener('click', () => {
    const rawVal = jsonInput.value.trim();
    if (!rawVal) {
        showError("Input JSON kosong!");
        return;
    }

    try {
        let parsed = JSON.parse(rawVal);
        
        // Ensure array of objects
        if (!Array.isArray(parsed)) {
            // If it's a single object, wrap it in array
            if (typeof parsed === 'object' && parsed !== null) {
                parsed = [parsed];
            } else {
                throw new Error("Data harus berupa Object atau Array of Objects.");
            }
        }

        if (parsed.length === 0) {
            throw new Error("Array JSON kosong.");
        }

        // Extract all unique keys for headers
        const keysSet = new Set();
        parsed.forEach(item => {
            if (item && typeof item === 'object') {
                Object.keys(item).forEach(k => keysSet.add(k));
            }
        });

        headers = Array.from(keysSet);
        if (headers.length === 0) {
            throw new Error("Tidak ada struktur data yang valid ditemukan.");
        }

        currentData = parsed;
        renderTable();
        enableExports();
        
    } catch (err) {
        console.error(err);
        showError("Format JSON tidak valid!");
        disableExports();
    }
});

function renderTable() {
    emptyState.classList.add('hidden');
    table.classList.remove('hidden');
    
    // Render Head
    thead.innerHTML = `<tr>${headers.map(h => `<th scope="col">${h}</th>`).join('')}</tr>`;
    
    // Render Body (max 50 rows for preview)
    const previewData = currentData.slice(0, 50);
    tbody.innerHTML = previewData.map(row => {
        return `<tr>` + headers.map(h => {
            let val = row[h];
            if (val === null || val === undefined) val = '';
            else if (typeof val === 'object') val = JSON.stringify(val);
            return `<td>${String(val).replace(/</g, '&lt;')}</td>`;
        }).join('') + `</tr>`;
    }).join('');

    rowCount.textContent = `${currentData.length} Baris Data`;
}

function enableExports() {
    exportCsvBtn.disabled = false;
    exportCsvBtn.classList.remove('btn-disabled');
    exportCsvBtn.classList.add('btn-active-csv');

    exportExcelBtn.disabled = false;
    exportExcelBtn.classList.remove('btn-disabled');
    exportExcelBtn.classList.add('btn-active-excel');
}

function disableExports() {
    currentData = null;
    exportCsvBtn.disabled = true;
    exportCsvBtn.classList.add('btn-disabled');
    exportCsvBtn.classList.remove('btn-active-csv');

    exportExcelBtn.disabled = true;
    exportExcelBtn.classList.add('btn-disabled');
    exportExcelBtn.classList.remove('btn-active-excel');

    emptyState.classList.remove('hidden');
    table.classList.add('hidden');
    rowCount.textContent = `0 Baris`;
}

// Convert data to 2D array for export
function get2DArray() {
    const result = [headers];
    currentData.forEach(row => {
        result.push(headers.map(h => {
            let val = row[h];
            if (val === null || val === undefined) return '';
            if (typeof val === 'object') return JSON.stringify(val);
            return val;
        }));
    });
    return result;
}

exportCsvBtn.addEventListener('click', () => {
    if (!currentData) return;
    
    // Manual CSV generation to handle quotes correctly
    const arrData = get2DArray();
    const csvContent = arrData.map(e => 
        e.map(val => {
            const strVal = String(val);
            if (strVal.includes(',') || strVal.includes('"') || strVal.includes('\n')) {
                return `"${strVal.replace(/"/g, '""')}"`;
            }
            return strVal;
        }).join(',')
    ).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'data_export.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
});

exportExcelBtn.addEventListener('click', () => {
    if (!currentData || typeof XLSX === 'undefined') return;
    
    const ws = XLSX.utils.json_to_sheet(currentData, {header: headers});
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data");
    XLSX.writeFile(wb, "data_export.xlsx");
});
