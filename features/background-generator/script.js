document.addEventListener("DOMContentLoaded", () => {
    // API Configuration
    let ACCESS_KEY = '';
    const API_URL = 'https://api.unsplash.com';

    async function getApiKey(exhaustKey = null) {
        if (!exhaustKey && ACCESS_KEY) return ACCESS_KEY;
        
        let url = '../../api/get_api_key.php?service=unsplash';
        let options = { method: 'GET' };
        
        if (exhaustKey) {
            options = {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'exhaust', service: 'unsplash', key: exhaustKey })
            };
        }
        
        const response = await fetch(url, options);
        const data = await response.json();
        if (!data.success) throw new Error(data.message);
        
        ACCESS_KEY = data.key;
        return ACCESS_KEY;
    }
    
    // DOM Elements
    const searchForm = document.getElementById('searchForm');
    const searchInput = document.getElementById('searchInput');
    const quickTags = document.getElementById('quickTags');
    const imageGrid = document.getElementById('imageGrid');
    const statusIndicator = document.getElementById('statusIndicator');
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    const loadMoreContainer = document.getElementById('loadMoreContainer');
    const btnGenerateAgain = document.getElementById('btnGenerateAgain');
    const resultHeader = document.getElementById('resultHeader');
    
    // Modal Elements
    const previewModal = document.getElementById('previewModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const modalImg = document.getElementById('modalImg');
    const modalLoader = document.getElementById('modalLoader');
    const modalAuthorImg = document.getElementById('modalAuthorImg');
    const modalAuthorName = document.getElementById('modalAuthorName');
    
    // State
    let currentQuery = '';
    let currentPage = 1;
    let isFetching = false;
    let currentPhotoData = null; // Store full data of clicked photo
    
    // Initialize
    fetchImages('', 1);
    
    // Events
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = searchInput.value.trim();
        if (query) {
            updateTagsSelection(''); // Clear tag selection
            currentQuery = query;
            currentPage = 1;
            fetchImages(currentQuery, currentPage);
        }
    });
    
    quickTags.addEventListener('click', (e) => {
        if (e.target.tagName === 'BUTTON') {
            const query = e.target.getAttribute('data-q');
            updateTagsSelection(query);
            searchInput.value = query;
            currentQuery = query;
            currentPage = 1;
            fetchImages(currentQuery, currentPage);
        }
    });
    
    btnGenerateAgain.addEventListener('click', () => {
        if (!isFetching) {
            currentPage++;
            fetchImages(currentQuery, currentPage);
        }
    });
    
    // Modal Events
    closeModalBtn.addEventListener('click', closeModal);
    previewModal.addEventListener('click', (e) => {
        if (e.target === previewModal) closeModal();
    });
    
    // Functions
    function updateTagsSelection(query) {
        document.querySelectorAll('.tag-btn').forEach(btn => {
            if (btn.getAttribute('data-q') === query) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }
    
    async function fetchImages(query, page) {
        isFetching = true;
        
        // Show status indicator only on first load
        if (page === 1) {
            imageGrid.innerHTML = '';
            statusIndicator.classList.remove('hidden');
            resultHeader.classList.add('hidden');
        } else {
            // For 'Generate Again', just show loading on the button
            const btnOriginalText = btnGenerateAgain.innerHTML;
            btnGenerateAgain.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Sedang mengambil...';
            btnGenerateAgain.disabled = true;
            btnGenerateAgain.classList.add('opacity-70');
            
            // Add a slight opacity to the grid to indicate loading
            imageGrid.classList.add('opacity-50');
            imageGrid.style.pointerEvents = 'none';
        }
        
        errorMessage.classList.add('hidden');
        loadMoreContainer.classList.add('hidden');
        
        try {
            const currentKey = await getApiKey();
            
            let url = '';
            if (query === '') {
                url = `${API_URL}/photos/random?count=3&client_id=${currentKey}`;
            } else {
                url = `${API_URL}/search/photos?query=${encodeURIComponent(query)}&page=${page}&per_page=3&client_id=${currentKey}`;
            }
            
            const response = await fetch(url);
            
            if (!response.ok) {
                if (response.status === 403 || response.status === 429) {
                    await getApiKey(currentKey); // Report exhausted & get new key
                    return fetchImages(query, page); // Retry with new key
                }
                throw new Error('Gagal mengambil data dari Unsplash.');
            }
            
            const data = await response.json();
            const photos = query === '' ? data : data.results;
            
            // Revert button state
            btnGenerateAgain.innerHTML = '<i class="fa-solid fa-dice group-hover:rotate-180 transition-transform duration-500 text-brand-500"></i> Belum cocok? Buat Lagi';
            btnGenerateAgain.disabled = false;
            btnGenerateAgain.classList.remove('opacity-70');
            
            imageGrid.classList.remove('opacity-50');
            imageGrid.style.pointerEvents = 'auto';
            
            if (photos.length === 0) {
                if (page > 1) {
                    // Reset if running out of pages
                    currentPage = 1;
                    fetchImages(query, 1);
                    return;
                } else {
                    showError('Tidak ada gambar yang ditemukan untuk pencarian tersebut.');
                    return;
                }
            }
            
            imageGrid.innerHTML = ''; // Clear only when new data arrives
            renderImages(photos);
            statusIndicator.classList.add('hidden');
            resultHeader.classList.remove('hidden');
            
            // Show load more if there are more results
            if (query === '' || (data.total_pages && page < data.total_pages)) {
                loadMoreContainer.classList.remove('hidden');
            }
            
        } catch (error) {
            console.error(error);
            showError(error.message);
        } finally {
            isFetching = false;
        }
    }
    
    function renderImages(photos) {
        photos.forEach(photo => {
            const item = document.createElement('div');
            item.className = 'masonry-item rounded-2xl overflow-hidden cursor-pointer relative shadow-sm border border-slate-200 transition-all hover:shadow-xl hover:scale-[1.02] bg-slate-100 flex flex-col h-64 md:h-80';
            
            // Using a placeholder color while loading
            item.style.backgroundColor = photo.color || '#f1f5f9';
            
            item.innerHTML = `
                <img src="${photo.urls.small}" alt="${photo.alt_description || 'Background'}" class="w-full h-full object-cover" loading="lazy" />
                <div class="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5">
                    <div class="author-info">
                        <img src="${photo.user.profile_image.small}" alt="${photo.user.name}" class="author-img">
                        <span class="author-name">${photo.user.name}</span>
                    </div>
                </div>
            `;
            
            item.addEventListener('click', () => openModal(photo));
            imageGrid.appendChild(item);
        });
    }
    
    function showError(msg) {
        statusIndicator.classList.add('hidden');
        loadMoreContainer.classList.add('hidden');
        resultHeader.classList.add('hidden');
        errorMessage.classList.remove('hidden');
        errorText.textContent = msg;
    }
    
    // Modal Functions
    window.openModal = function(photo) {
        currentPhotoData = photo;
        
        // Reset modal state
        modalImg.src = '';
        modalImg.classList.add('opacity-0');
        modalLoader.classList.remove('hidden');
        
        // Set metadata
        modalAuthorImg.src = photo.user.profile_image.medium;
        modalAuthorName.textContent = photo.user.name;
        modalAuthorName.href = `${photo.user.links.html}?utm_source=super_tools&utm_medium=referral`;
        
        // Show modal
        previewModal.classList.remove('hidden');
        previewModal.classList.add('flex');
        setTimeout(() => {
            previewModal.classList.remove('opacity-0');
        }, 10);
        
        // Load high-res image for preview
        const highResUrl = photo.urls.regular;
        const img = new Image();
        img.onload = () => {
            modalImg.src = highResUrl;
            modalLoader.classList.add('hidden');
            modalImg.classList.remove('opacity-0');
        };
        img.src = highResUrl;
    }
    
    function closeModal() {
        previewModal.classList.add('opacity-0');
        setTimeout(() => {
            previewModal.classList.add('hidden');
            previewModal.classList.remove('flex');
            modalImg.src = '';
            currentPhotoData = null;
        }, 300);
    }
    
    // Trigger download Unsplash compliant
    // Unsplash requires triggering their download endpoint to count downloads
    window.downloadImage = async function(quality = 'full') {
        if (!currentPhotoData) return;
        
        const originalBtnText = event.target.innerHTML;
        const btn = event.target;
        btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Memproses...';
        
        try {
            const currentKey = await getApiKey();
            // 1. Trigger Unsplash download endpoint (required by API guidelines)
            await fetch(`${currentPhotoData.links.download_location}&client_id=${currentKey}`);
            
            // 2. Fetch the actual image blob
            const urlToDownload = quality === 'full' ? currentPhotoData.urls.full : currentPhotoData.urls.regular;
            
            const response = await fetch(urlToDownload);
            const blob = await response.blob();
            
            // 3. Create blob link and download
            const objectUrl = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = objectUrl;
            a.download = `unsplash-${currentPhotoData.id}-${quality}.jpg`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(objectUrl);
            
        } catch (err) {
            alert('Gagal mengunduh gambar. Silakan coba buka di tab baru melalui profil fotografer.');
            console.error(err);
        } finally {
            btn.innerHTML = originalBtnText;
        }
    }
});
