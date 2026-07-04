// utils.js - Utility functions for Calendar Generator

const MONTH_NAMES_ID = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];

const DAY_NAMES_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

const PASARAN_NAMES = ["Legi", "Pahing", "Pon", "Wage", "Kliwon"];

const JAVANESE_MONTHS = {
    "Muharram": "Sura",
    "Safar": "Sapar",
    "Rabi' al-awwal": "Mulud",
    "Rabi' al-Thani": "Bakda Mulud",
    "Jumada al-awwal": "Jumadil Awal",
    "Jumada al-Thani": "Jumadil Akhir",
    "Rajab": "Rejeb",
    "Sha'ban": "Ruwah",
    "Ramadan": "Pasa",
    "Shawwal": "Sawal",
    "Dhu al-Qi'dah": "Sela",
    "Dhu al-Hijjah": "Besar"
};

/**
 * Mendapatkan nama bulan dalam bahasa Indonesia
 * @param {number} monthIndex 0-11
 * @returns {string} Nama bulan
 */
function getMonthName(monthIndex) {
    return MONTH_NAMES_ID[monthIndex];
}

/**
 * Mendapatkan nama hari dalam bahasa Indonesia
 * @param {number} dayIndex 0-6 (0 = Minggu)
 * @returns {string} Nama hari
 */
function getDayName(dayIndex) {
    return DAY_NAMES_ID[dayIndex];
}

/**
 * Cek apakah sebuah tanggal adalah hari Minggu
 * @param {Date|number} date Objek Date atau index hari (0-6)
 * @returns {boolean}
 */
function isSunday(date) {
    if (date instanceof Date) {
        return date.getDay() === 0;
    }
    return date === 0;
}

/**
 * Format tanggal YYYY-MM-DD
 * @param {number} year 
 * @param {number} month 0-11
 * @param {number} date 1-31
 * @returns {string} 
 */
function formatDateString(year, month, date) {
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(date).padStart(2, '0');
    return `${year}-${mm}-${dd}`;
}

/**
 * Menghitung hari Pasaran Jawa untuk tanggal tertentu
 * Basis: 1 Januari 2000 adalah Sabtu Pahing (index pasaran = 1)
 */
function getPasaran(year, month, date) {
    const epoch = new Date(2000, 0, 1).getTime(); // 1 Jan 2000
    const target = new Date(year, month, date).getTime();
    const diffDays = Math.round((target - epoch) / (1000 * 60 * 60 * 24));
    const pasaranIdx = ((1 + diffDays) % 5 + 5) % 5;
    return PASARAN_NAMES[pasaranIdx];
}

function getJavaneseMonth(hijriMonthEng) {
    // Some APIs return "Sha'ban", some "Sha`ban", "Shaban". Fallbacks:
    const normalized = hijriMonthEng.replace(/[`']/g, "'");
    return JAVANESE_MONTHS[normalized] || hijriMonthEng;
}

function toArabicDigits(numStr) {
    const arabicNumbers = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return String(numStr).split('').map(char => {
        if (char >= '0' && char <= '9') return arabicNumbers[parseInt(char)];
        return char;
    }).join('');
}

window.CalUtils = {
    getMonthName,
    getDayName,
    isSunday,
    formatDateString,
    getPasaran,
    getJavaneseMonth,
    toArabicDigits
};
