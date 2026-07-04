// api.js - Handles fetching calendar data (Holidays & Hijri)

const API_CACHE = {
    holidays: {}, // year -> data
    hijri: {}     // YYYY-MM -> data
};

/**
 * Fetch Public Holidays for Indonesia
 * @param {number} year 
 * @returns {Promise<Object>} Map of dateString (YYYY-MM-DD) -> Holiday Name
 */
async function fetchHolidays(year) {
    if (API_CACHE.holidays[year]) {
        return API_CACHE.holidays[year];
    }

    let holidaysMap = {};
    try {
        // Try Nager.Date API
        const response = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/ID`);
        if (!response.ok) throw new Error('Nager API failed');
        const data = await response.json();
        
        data.forEach(h => {
            holidaysMap[h.date] = h.localName || h.name;
        });
    } catch (err) {
        console.warn(`[API] Nager API failed for ${year}, using local fallback...`, err);
        try {
            // Fallback to local JSON
            const fallbackRes = await fetch(`data/holidays/holidays-${year}.json`);
            if (fallbackRes.ok) {
                const data = await fallbackRes.json();
                data.forEach(h => {
                    holidaysMap[h.date] = h.name;
                });
            } else {
                console.warn(`[API] No local fallback found for ${year}`);
            }
        } catch (fallbackErr) {
            console.error('[API] Fallback also failed', fallbackErr);
        }
    }

    API_CACHE.holidays[year] = holidaysMap;
    return holidaysMap;
}

/**
 * Fetch Hijri Calendar for a specific month and year
 * @param {number} year 
 * @param {number} month 1-12
 * @returns {Promise<Object>} Map of dateString (YYYY-MM-DD) -> Hijri Info
 */
async function fetchHijriMonth(year, month) {
    const cacheKey = `${year}-${String(month).padStart(2, '0')}`;
    if (API_CACHE.hijri[cacheKey]) {
        return API_CACHE.hijri[cacheKey];
    }

    let hijriMap = {};
    try {
        const response = await fetch(`https://api.aladhan.com/v1/gToHCalendar/${month}/${year}`);
        if (!response.ok) throw new Error('Aladhan API failed');
        const json = await response.json();
        
        if (json.code === 200 && json.data) {
            json.data.forEach(item => {
                // item.gregorian.date is "DD-MM-YYYY", need to convert to YYYY-MM-DD
                const gDateParts = item.gregorian.date.split('-'); // [DD, MM, YYYY]
                const dateKey = `${gDateParts[2]}-${gDateParts[1]}-${gDateParts[0]}`;
                
                hijriMap[dateKey] = {
                    date: item.hijri.day,
                    monthName: item.hijri.month.en,
                    year: item.hijri.year,
                    holidays: item.hijri.holidays || [] // Array of holiday names
                };
            });
        }
    } catch (err) {
        console.error(`[API] Aladhan API failed for ${month}/${year}`, err);
    }

    API_CACHE.hijri[cacheKey] = hijriMap;
    return hijriMap;
}

window.CalAPI = {
    fetchHolidays,
    fetchHijriMonth
};
