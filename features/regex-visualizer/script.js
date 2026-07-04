// script.js
const regexInput = document.getElementById('regex-input');
const flagsInput = document.getElementById('regex-flags');
const testString = document.getElementById('test-string');
const resultDisplay = document.getElementById('result-display');
const matchCountDisplay = document.getElementById('match-count');
const errorMsg = document.getElementById('regex-error');

// Set default test string
testString.value = `Hubungi support@1clickecosystem.com atau admin@perusahaan.co.id untuk info lebih lanjut.
Telepon: 0812-3456-7890 atau (021) 1234567.
Tahun rilis: 2026.`;

function evaluateRegex() {
    const pattern = regexInput.value;
    const flags = flagsInput.value;
    const text = testString.value;

    if (!pattern && !text) {
        resultDisplay.innerHTML = 'Ketik teks uji untuk melihat hasil pencocokan.';
        matchCountDisplay.textContent = '0 Matches';
        errorMsg.classList.add('hidden');
        return;
    }

    if (!pattern) {
        resultDisplay.textContent = text;
        matchCountDisplay.textContent = '0 Matches';
        errorMsg.classList.add('hidden');
        return;
    }

    try {
        const regex = new RegExp(pattern, flags);
        errorMsg.classList.add('hidden');
        regexInput.classList.remove('text-red-400');
        regexInput.classList.add('text-amber-400');

        let matches = [];
        let match;
        
        // Handle global flag or non-global flag
        if (regex.global) {
            // Need to avoid infinite loops with zero-length matches
            let lastLastIndex = -1;
            while ((match = regex.exec(text)) !== null) {
                if (regex.lastIndex === lastLastIndex) {
                    regex.lastIndex++;
                    continue; // Prevent infinite loop for zero length matches like ^ or $
                }
                lastLastIndex = regex.lastIndex;
                if (match[0].length > 0) {
                    matches.push({ start: match.index, end: match.index + match[0].length });
                }
            }
        } else {
            match = regex.exec(text);
            if (match && match[0].length > 0) {
                matches.push({ start: match.index, end: match.index + match[0].length });
            }
        }

        matchCountDisplay.textContent = `${matches.length} Matches`;

        // Highlight matches
        if (matches.length === 0) {
            resultDisplay.textContent = text;
            return;
        }

        let highlightedHtml = '';
        let lastIndex = 0;
        let useAltColor = false;

        matches.forEach(m => {
            // Add unmatched text
            if (m.start > lastIndex) {
                highlightedHtml += escapeHtml(text.substring(lastIndex, m.start));
                useAltColor = false; // Reset color logic if there's space between matches
            }
            
            // Add matched text
            const matchText = escapeHtml(text.substring(m.start, m.end));
            const colorClass = useAltColor ? 'regex-match alt' : 'regex-match';
            highlightedHtml += `<span class="${colorClass}">${matchText}</span>`;
            
            // Toggle alt color for contiguous matches
            useAltColor = !useAltColor;
            lastIndex = m.end;
        });

        // Add remaining text
        if (lastIndex < text.length) {
            highlightedHtml += escapeHtml(text.substring(lastIndex));
        }

        resultDisplay.innerHTML = highlightedHtml;

    } catch (err) {
        // Invalid Regex
        errorMsg.querySelector('span').textContent = err.message;
        errorMsg.classList.remove('hidden');
        regexInput.classList.remove('text-amber-400');
        regexInput.classList.add('text-red-400');
        
        resultDisplay.textContent = text;
        matchCountDisplay.textContent = 'Error';
    }
}

function escapeHtml(unsafe) {
    return unsafe
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
}

// Event Listeners
regexInput.addEventListener('input', evaluateRegex);
flagsInput.addEventListener('input', evaluateRegex);
testString.addEventListener('input', evaluateRegex);

// Initial Evaluation
evaluateRegex();
