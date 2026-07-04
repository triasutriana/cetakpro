document.addEventListener('DOMContentLoaded', () => {
    // API Configuration
    let API_KEY = '';
    const API_URL = 'https://pixabay.com/api/';

    async function getApiKey(exhaustKey = null) {
        if (!exhaustKey && API_KEY) return API_KEY;
        
        let url = '../../api/get_api_key.php?service=pixabay';
        let options = { method: 'GET' };
        
        if (exhaustKey) {
            options = {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'exhaust', service: 'pixabay', key: exhaustKey })
            };
        }
        
        const response = await fetch(url, options);
        const data = await response.json();
        if (!data.success) throw new Error(data.message);
        
        API_KEY = data.key;
        return API_KEY;
    }
    
    // DOM Elements
    const searchForm = document.getElementById('searchForm');
    const searchInput = document.getElementById('searchInput');
    const btnGenerateAgain = document.getElementById('btnGenerateAgain');
    
    // States
    const stateContainer = document.getElementById('stateContainer');
    const stateInitial = document.getElementById('stateInitial');
    const stateLoading = document.getElementById('stateLoading');
    const stateError = document.getElementById('stateError');
    const errorMsg = document.getElementById('errorMsg');
    
    // Results
    const resultContainer = document.getElementById('resultContainer');
    const resultQuery = document.getElementById('resultQuery');
    const ornamentGrid = document.getElementById('ornamentGrid');
    
    // Modal
    const previewModal = document.getElementById('previewModal');
    const modalContent = document.getElementById('modalContent');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const modalImg = document.getElementById('modalImg');
    const modalImgLoader = document.getElementById('modalImgLoader');
    const modalAuthor = document.getElementById('modalAuthor');
    const modalDims = document.getElementById('modalDims');
    const btnPixabayLink = document.getElementById('btnPixabayLink');
    const btnDownload = document.getElementById('btnDownload');
    
    // App State
    let currentQuery = '';
    let currentPage = 1;
    let isFetching = false;
    let currentPhotoData = null;
    
    // Events
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = searchInput.value.trim();
        if (query && !isFetching) {
            currentQuery = query;
            currentPage = 1;
            fetchOrnaments();
        }
    });
    
    btnGenerateAgain.addEventListener('click', () => {
        if (!isFetching && currentQuery) {
            currentPage++;
            fetchOrnaments();
        }
    });
    
    // Logic
    function setState(state, isFirstLoad = true) {
        if (isFirstLoad) {
            stateContainer.classList.remove('hidden');
            resultContainer.classList.add('hidden');
            resultContainer.classList.remove('flex');
            
            stateInitial.classList.add('hidden');
            stateLoading.classList.add('hidden');
            stateError.classList.add('hidden');
            
            if (state === 'initial') stateInitial.classList.remove('hidden');
            else if (state === 'loading') stateLoading.classList.remove('hidden');
            else if (state === 'error') stateError.classList.remove('hidden');
        }
        
        if (state === 'success') {
            stateContainer.classList.add('hidden');
            resultContainer.classList.remove('hidden');
            resultContainer.classList.add('flex');
        }
    }
    
    async function fetchOrnaments() {
        isFetching = true;
        
        if (currentPage === 1) {
            setState('loading', true);
        } else {
            // Smooth loading for 'Generate Again'
            const btnOriginalText = btnGenerateAgain.innerHTML;
            btnGenerateAgain.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Menyiapkan...';
            btnGenerateAgain.disabled = true;
            btnGenerateAgain.classList.add('opacity-70');
            
            ornamentGrid.classList.add('opacity-50');
            ornamentGrid.style.pointerEvents = 'none';
        }
        
        try {
            const currentKey = await getApiKey();
            // Kita tidak membatasi tipe gambar agar sesuai permintaan umum
            const params = new URLSearchParams({
                key: currentKey,
                q: currentQuery,
                image_type: 'all', 
                per_page: 4, // Selalu tampilkan tepat 4
                page: currentPage,
                safesearch: true
            });
            
            const response = await fetch(`${API_URL}?${params.toString()}`);
            if (!response.ok) {
                if (response.status === 429 || response.status === 403) {
                    await getApiKey(currentKey); // Report exhausted & get new key
                    return fetchOrnaments(); // Retry with new key
                }
                throw new Error('Gagal menghubungi API Pixabay.');
            }
            const data = await response.json();
            
            if (currentPage > 1) {
                // Revert button state
                btnGenerateAgain.innerHTML = '<i class="fa-solid fa-dice group-hover:rotate-180 transition-transform duration-500 text-brand-500"></i> Belum cocok? Buat Lagi';
                btnGenerateAgain.disabled = false;
                btnGenerateAgain.classList.remove('opacity-70');
                
                ornamentGrid.classList.remove('opacity-50');
                ornamentGrid.style.pointerEvents = 'auto';
            }
            
            if (data.hits && data.hits.length > 0) {
                renderGrid(data.hits);
                resultQuery.textContent = currentQuery;
                setState('success', false);
                
                // Jika hasil yang didapat < 4 (misal habis), kita reset page ke 1
                if (data.hits.length < 4) {
                    currentPage = 0; // next click becomes 1
                }
            } else {
                if (currentPage > 1) {
                    // Jika di page > 1 kosong, artinya habis. Reset ke page 1.
                    currentPage = 1;
                    fetchOrnaments();
                } else {
                    throw new Error(`Tidak ditemukan gambar untuk "${currentQuery}".`);
                }
            }
        } catch (error) {
            console.error('API Error:', error);
            errorMsg.textContent = error.message || 'Terjadi kesalahan saat menghubungi API Pixabay.';
            setState('error', true);
        } finally {
            isFetching = false;
        }
    }
    
    function renderGrid(hits) {
        ornamentGrid.innerHTML = '';
        
        hits.forEach((hit, index) => {
            const card = document.createElement('div');
            card.className = 'ornament-card bg-white border border-slate-200 rounded-2xl overflow-hidden cursor-pointer relative group flex flex-col';
            
            // Menggunakan background pattern agar transparansi vektor terlihat bagus
            card.innerHTML = `
                <div class="h-48 md:h-56 bg-pattern flex items-center justify-center p-6 relative overflow-hidden">
                    <img src="${hit.webformatURL}" alt="Ornament" class="max-w-full max-h-full object-contain drop-shadow-md group-hover:scale-110 transition-transform duration-500">
                    <div class="absolute inset-0 bg-brand-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                        <span class="bg-white text-brand-600 font-bold px-4 py-2 rounded-full shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-all">Lihat Detail</span>
                    </div>
                </div>
                <div class="p-4 border-t border-slate-100 bg-white flex justify-between items-center text-sm">
                    <div class="flex items-center gap-2 text-slate-600">
                        <img src="${hit.userImageURL || 'https://pixabay.com/static/img/profile_image_dummy.svg'}" class="w-6 h-6 rounded-full border border-slate-200">
                        <span class="font-medium truncate max-w-[100px]">${hit.user}</span>
                    </div>
                    <div class="text-slate-400 font-medium">
                        ${hit.imageWidth}x${hit.imageHeight}
                    </div>
                </div>
            `;
            
            card.addEventListener('click', () => openModal(hit));
            ornamentGrid.appendChild(card);
        });
    }
    
    // Modal Functions
    function openModal(hit) {
        currentPhotoData = hit;
        
        // Setup text
        modalAuthor.textContent = `By: ${hit.user}`;
        modalDims.textContent = `Dimensi: ${hit.imageWidth} x ${hit.imageHeight} px`;
        btnPixabayLink.href = hit.pageURL;
        
        // Reset image
        modalImg.src = '';
        modalImg.classList.add('hidden');
        modalImgLoader.classList.remove('hidden');
        
        // Open modal UI
        previewModal.classList.remove('hidden');
        setTimeout(() => {
            previewModal.classList.remove('opacity-0');
            modalContent.classList.remove('scale-95');
        }, 10);
        
        // Load image (using largeImageURL for high res preview)
        const img = new Image();
        img.onload = () => {
            modalImg.src = hit.largeImageURL;
            modalImgLoader.classList.add('hidden');
            modalImg.classList.remove('hidden');
        };
        img.src = hit.largeImageURL;
    }
    
    function closeModal() {
        previewModal.classList.add('opacity-0');
        modalContent.classList.add('scale-95');
        setTimeout(() => {
            previewModal.classList.add('hidden');
            modalImg.src = '';
        }, 300);
    }
    
    closeModalBtn.addEventListener('click', closeModal);
    previewModal.addEventListener('click', (e) => {
        if (e.target === previewModal) closeModal();
    });
    
    // Download logic
    btnDownload.addEventListener('click', async () => {
        if (!currentPhotoData) return;
        
        const originalText = btnDownload.innerHTML;
        btnDownload.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Memproses...';
        
        try {
            // Karena gambar dari domain Pixabay mungkin kena block CORS jika di download via blob JS,
            // opsi paling aman adalah buka di tab baru, atau fetch API proxy (tidak punya).
            // Tapi kita coba fetch blob dulu, karena Pixabay biasanya allow CORS untuk images.
            const response = await fetch(currentPhotoData.largeImageURL);
            const blob = await response.blob();
            
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            // Dapatkan ekstensi dari URL aslinya
            const ext = currentPhotoData.largeImageURL.split('.').pop() || 'jpg';
            a.download = `ornament-${currentPhotoData.id}.${ext}`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            
        } catch (error) {
            console.error('Download error:', error);
            // Fallback: buka gambar di tab baru
            window.open(currentPhotoData.largeImageURL, '_blank');
        } finally {
            btnDownload.innerHTML = originalText;
        }
    });
});
