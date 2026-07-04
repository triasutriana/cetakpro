// calendar-engine.js - Generates calendar grid data

/**
 * Generate a complete calendar object for a specific month and year
 * @param {number} year 
 * @param {number} month 0-11
 * @param {Object} holidaysMap Map of dateString -> holiday name
 * @param {Object} hijriMap Map of dateString -> Hijri object
 * @returns {Array<Array<Object>>} 2D array representing weeks and days
 */
function generateMonthGrid(year, month, holidaysMap = {}, hijriMap = {}) {
    const grid = [];
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    // We start the grid on Sunday (0)
    const startOffset = firstDay.getDay(); // 0-6
    
    let currentWeek = [];
    
    // Padding before the 1st
    for (let i = 0; i < startOffset; i++) {
        currentWeek.push(null); // Empty slot
    }
    
    for (let d = 1; d <= lastDay.getDate(); d++) {
        const currentDate = new Date(year, month, d);
        const dateStr = window.CalUtils.formatDateString(year, month, d);
        
        const isSunday = currentDate.getDay() === 0;
        const holidayName = holidaysMap[dateStr] || null;
        const isHoliday = holidayName !== null;
        
        const hijriData = hijriMap[dateStr] || null;
        
        const dayObj = {
            masehi: d,
            dateString: dateStr,
            isSunday: isSunday,
            isHoliday: isHoliday,
            holidayName: holidayName,
            hijriDate: hijriData ? hijriData.date : '',
            hijriMonth: hijriData ? hijriData.monthName : '',
            hijriYear: hijriData ? hijriData.year : '',
            javaneseMonth: hijriData ? window.CalUtils.getJavaneseMonth(hijriData.monthName) : '',
            javaneseYear: hijriData ? (parseInt(hijriData.year) + 512).toString() : '', // Roughly +512, though technically 1959 vs 1447. 1959 - 1447 = 512.
            pasaran: window.CalUtils.getPasaran(year, month, d),
            islamicHolidays: hijriData && hijriData.holidays.length > 0 ? hijriData.holidays : []
        };
        
        currentWeek.push(dayObj);
        
        if (currentWeek.length === 7) {
            grid.push(currentWeek);
            currentWeek = [];
        }
    }
    
    // Padding after the end of the month
    if (currentWeek.length > 0) {
        while (currentWeek.length < 7) {
            currentWeek.push(null);
        }
        grid.push(currentWeek);
    }
    
    return grid;
}

window.CalEngine = {
    generateMonthGrid
};
