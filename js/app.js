// Service Worker Registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
            .then(reg => console.log('SW registered:', reg))
            .catch(err => console.log('SW registration failed:', err));
    });
}

// Theme Logic
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const body = document.body;
const clearBtn = document.getElementById('clearBtn'); // FAB Clear Button
const aboutBtn = document.getElementById('aboutBtn'); // About Button in Controls Header
const aboutSection = document.getElementById('aboutSection'); // About section div

// Check local storage or default to dark
const savedTheme = localStorage.getItem('theme') || 'dark';
body.setAttribute('data-theme', savedTheme);
updateIcon(savedTheme);

themeToggle.addEventListener('click', () => {
    const current = body.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    body.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    updateIcon(next);
});

function updateIcon(theme) {
    themeIcon.innerHTML = theme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
}

// App Logic
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// UI Containers
const uploadContainer = document.getElementById('uploadContainer');
const dataContainer = document.getElementById('dataContainer');
const step2Controls = document.getElementById('step2Controls');
const controlsSheet = document.getElementById('controlsSheet');
const previewContainer = document.getElementById('previewContainer'); // New reference

// New Buttons
const galleryBtn = document.getElementById('galleryBtn');
const cameraBtn = document.getElementById('cameraBtn');
const installBtn = document.getElementById('installBtn');
const searchBtn = document.getElementById('searchBtn'); // Search Button
const searchInput = document.getElementById('searchInput'); // Search Input
const searchResults = document.getElementById('searchResults');
const searchStatus = document.getElementById('searchStatus');

// Camera UI
const cameraOverlay = document.getElementById('cameraOverlay');
const cameraFeed = document.getElementById('cameraFeed');
const closeCameraBtn = document.getElementById('closeCameraBtn');
const shutterBtn = document.getElementById('shutterBtn');
const switchCameraBtn = document.getElementById('switchCameraBtn');
let cameraStream = null;
let useFrontCamera = false;

// Inputs
const inputs = {
    img: document.getElementById('imgUpload'),
    addr1: document.getElementById('addrLine1'),
    addr2: document.getElementById('addrLine2'),
    lat: document.getElementById('latInput'),
    lng: document.getElementById('lngInput'),
    date: document.getElementById('dateInput'),
    pos: document.getElementById('posInput'),
    btnGeo: document.getElementById('getLocationBtn'),
    btnDown: document.getElementById('downloadBtn'),
    msg: document.getElementById('emptyMsg')
};

let currentImg = null;
let mapTileImg = null; 
let deferredPrompt;
let searchTimer = null;
let searchController = null;

// PWA Install Logic
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn.style.display = 'flex'; // Show install button
});

installBtn.addEventListener('click', async () => {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
            installBtn.style.display = 'none';
        }
        deferredPrompt = null;
    }
});

// Button Bindings
if (galleryBtn) {
    galleryBtn.addEventListener('click', () => {
        inputs.img.removeAttribute('capture');
        inputs.img.click();
    });
}

if (cameraBtn) {
    cameraBtn.addEventListener('click', startCamera);
}

// Search Logic
if (searchBtn) {
    searchBtn.addEventListener('click', searchLocation);
}
// Allow 'Enter' key in search input
if (searchInput) {
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            searchLocation();
        }
        if (e.key === 'Escape') {
            hideSearchResults();
        }
    });
    searchInput.addEventListener('input', () => {
        window.clearTimeout(searchTimer);
        const query = searchInput.value.trim();
        if (query.length < 3) {
            hideSearchResults();
            searchStatus.textContent = '';
            return;
        }
        searchTimer = window.setTimeout(() => searchSuggestions(query), 400);
    });
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-box-wrapper')) hideSearchResults();
    });
}

function searchLocation() {
    const query = searchInput.value.trim();
    if (!query) return;

    searchBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>'; // Loading state
    searchBtn.disabled = true;
    searchStatus.textContent = 'Searching...';

    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`)
        .then(res => res.json())
        .then(data => {
            searchBtn.innerHTML = '<i class="fas fa-search"></i>'; // Reset icon
            searchBtn.disabled = false;
            
            if (data && data.length > 0) {
                const result = data[0];
                applySearchResult(result);
                searchStatus.textContent = `${data.length} result${data.length === 1 ? '' : 's'} found`;
            } else {
                searchStatus.textContent = 'Location not found. Try a more specific place.';
                hideSearchResults();
            }
        })
        .catch(err => {
            console.error(err);
            searchBtn.innerHTML = '<i class="fas fa-search"></i>';
            searchBtn.disabled = false;
            searchStatus.textContent = 'Search failed. Check your connection.';
        });
}

async function searchSuggestions(query) {
    if (searchController) searchController.abort();
    searchController = new AbortController();
    searchStatus.textContent = 'Searching...';

    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`,
            { signal: searchController.signal }
        );
        const data = await response.json();
        if (!Array.isArray(data) || data.length === 0) {
            hideSearchResults();
            searchStatus.textContent = 'No matching places';
            return;
        }

        searchResults.innerHTML = '';
        data.forEach((result) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'search-result';
            button.setAttribute('role', 'option');
            button.textContent = result.display_name;
            button.addEventListener('click', () => {
                searchInput.value = result.display_name;
                applySearchResult(result);
                hideSearchResults();
                searchStatus.textContent = 'Location selected';
            });
            searchResults.appendChild(button);
        });
        searchResults.classList.remove('d-none');
        searchInput.setAttribute('aria-expanded', 'true');
        searchStatus.textContent = `${data.length} matching place${data.length === 1 ? '' : 's'}`;
    } catch (err) {
        if (err.name !== 'AbortError') {
            searchStatus.textContent = 'Search failed. Check your connection.';
        }
    }
}

function applySearchResult(result) {
    const lat = parseFloat(result.lat).toFixed(6);
    const lng = parseFloat(result.lon).toFixed(6);
    inputs.lat.value = lat;
    inputs.lng.value = lng;
    inputs.addr1.value = result.display_name.split(',').slice(0, 2).join(', ');
    inputs.addr2.value = result.display_name;
    updateMapTile();
    fetchAddress(lat, lng);
    render();
}

function hideSearchResults() {
    if (searchResults) searchResults.classList.add('d-none');
    if (searchInput) searchInput.setAttribute('aria-expanded', 'false');
}

if (closeCameraBtn) closeCameraBtn.addEventListener('click', stopCamera);
if (shutterBtn) shutterBtn.addEventListener('click', capturePhoto);
if (switchCameraBtn) {
    switchCameraBtn.addEventListener('click', () => {
        useFrontCamera = !useFrontCamera;
        stopCamera();
        startCamera();
    });
}

async function startCamera() {
    try {
        const videoElement = document.getElementById('cameraFeed'); // Re-query explicitly
        const overlayElement = document.getElementById('cameraOverlay'); // Re-query explicitly

        if (!videoElement) {
            throw new Error("Video element 'cameraFeed' not found in DOM.");
        }

        const constraints = {
            video: {
                facingMode: useFrontCamera ? 'user' : 'environment'
            }
        };
        cameraStream = await navigator.mediaDevices.getUserMedia(constraints);
        videoElement.srcObject = cameraStream;
        overlayElement.classList.remove('d-none');
        
        // Update global reference if needed or just use local
        // cameraFeed = videoElement; 
    } catch (err) {
        console.error("Camera access error:", err);
        alert(`Camera Error: ${err.name} - ${err.message}\n\nNote: Camera requires HTTPS or localhost.`);
        // Fallback to file input if live camera fails
        inputs.img.setAttribute('capture', 'environment');
        inputs.img.click();
    }
}

function stopCamera() {
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
    }
    cameraOverlay.classList.add('d-none');
}

function capturePhoto() {
    const videoElement = document.getElementById('cameraFeed'); // Re-query explicitly
    
    if (!cameraStream || !videoElement) return;
    
    // Create a temporary canvas to capture the frame
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = videoElement.videoWidth;
    tempCanvas.height = videoElement.videoHeight;
    const tempCtx = tempCanvas.getContext('2d');
    
    // Draw video frame to canvas
    tempCtx.drawImage(videoElement, 0, 0, tempCanvas.width, tempCanvas.height);
    
    // Convert to URL and load
    const dataUrl = tempCanvas.toDataURL('image/jpeg');
    loadImage(dataUrl);
    
    stopCamera();
}

// Event Listeners
inputs.img.addEventListener('change', handleImageUpload);
clearBtn.addEventListener('click', resetApp);
aboutBtn.addEventListener('click', toggleAbout); 

[inputs.addr1, inputs.addr2, inputs.date, inputs.pos].forEach(el => {
    el.addEventListener('input', render);
});

[inputs.lat, inputs.lng].forEach(el => {
    el.addEventListener('change', () => {
        updateMapTile();
        render();
    });
    el.addEventListener('input', render); 
});

inputs.btnGeo.addEventListener('click', getGPS);
inputs.btnDown.addEventListener('click', download);

canvas.addEventListener('pointerdown', (event) => {
    if (!currentImg) return;
    canvas.setPointerCapture(event.pointerId);
    moveOverlayToPointer(event);
});
canvas.addEventListener('pointermove', (event) => {
    if (!currentImg || !canvas.hasPointerCapture(event.pointerId)) return;
    moveOverlayToPointer(event);
});

function moveOverlayToPointer(event) {
    const rect = canvas.getBoundingClientRect();
    const relativeX = (event.clientX - rect.left) / rect.width;
    const relativeY = (event.clientY - rect.top) / rect.height;
    const horizontal = relativeX < 0.5 ? 'left' : 'right';
    const vertical = relativeY < 0.5 ? 'top' : 'bottom';
    inputs.pos.value = `${vertical}-${horizontal}`;
    render();
}

// --- Centralized View State Management ---
// viewState can be: 'initial', 'editing', 'about'
function setView(viewState) {
    if (viewState === 'initial') {
        // Show Upload, Hide Controls/About
        uploadContainer.classList.remove('d-none');
        dataContainer.classList.add('d-none');
        aboutSection.classList.add('d-none');
        
        // Reset Controls Animation
        step2Controls.classList.remove('expanded');
        step2Controls.classList.add('collapsed'); // Explicit collapse
        controlsSheet.classList.add('collapsed'); // Mobile sheet collapse
        
        // Hide FAB
        clearBtn.style.display = 'none';
        
        // Preview: Show Placeholder
        inputs.msg.style.display = 'flex';
        canvas.classList.add('d-none');
    }
    else if (viewState === 'editing') {
        // Hide Upload, Show Controls
        uploadContainer.classList.add('d-none');
        dataContainer.classList.remove('d-none');
        aboutSection.classList.add('d-none');
        
        // Trigger Animation (Synchronous class add, CSS handles transition)
        step2Controls.classList.add('expanded');
        step2Controls.classList.remove('collapsed');
        controlsSheet.classList.remove('collapsed');
        
        // Show FAB
        clearBtn.style.display = 'flex';
        
        // Preview: Show Canvas
        inputs.msg.style.display = 'none';
        canvas.classList.remove('d-none');
    }
    else if (viewState === 'about') {
        // Hide Upload/Controls, Show About
        uploadContainer.classList.add('d-none');
        dataContainer.classList.add('d-none');
        aboutSection.classList.remove('d-none');
        
        // Ensure sheet is visible enough to see about section
        controlsSheet.classList.remove('collapsed');
        step2Controls.classList.remove('expanded'); // Collapse controls if they were open behind
        
        // Preview remains in its current state (Canvas or Placeholder)
    }
}

// Initial State
if (!inputs.date.value) inputs.date.value = toLocalDateTime(new Date());
updateMapTile(); 
setView('initial');


function handleImageUpload(e) {
    const file = e.target.files[0];
    if(!file) return;
    
    extractLocation(file);
    
    if (file.name.toLowerCase().endsWith('.heic') || 
        file.name.toLowerCase().endsWith('.heif') || 
        file.type === "image/heic" || 
        file.type === "image/heif") {
        
        inputs.msg.textContent = "Converting HEIC...";
        inputs.msg.style.display = 'block';
        
        if (typeof heic2any !== 'function') {
            alert("HEIC conversion is unavailable. Please choose a JPG or PNG image.");
            inputs.msg.innerHTML = '<div class="empty-icon">📷</div><div>Select an image to start</div>';
            setView('initial');
            return;
        }

        heic2any({
            blob: file,
            toType: "image/jpeg",
            quality: 0.9
        })
        .then(function (conversionResult) {
            const blob = Array.isArray(conversionResult) ? conversionResult[0] : conversionResult;
            const url = URL.createObjectURL(blob);
            loadImage(url);
        })
        .catch(function (err) {
            console.error(err);
            alert("Error converting HEIC image: " + err.message);
            inputs.msg.textContent = "Error loading image";
        });
        return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
        loadImage(event.target.result);
    };
    reader.readAsDataURL(file);
}

function extractLocation(file) {
    if (typeof EXIF === 'undefined') return;
    EXIF.getData(file, function() {
        const latTags = EXIF.getTag(this, "GPSLatitude");
        const latRef = EXIF.getTag(this, "GPSLatitudeRef");
        const lngTags = EXIF.getTag(this, "GPSLongitude");
        const lngRef = EXIF.getTag(this, "GPSLongitudeRef");

        if (latTags && lngTags) {
            const lat = convertDMSToDD(latTags, latRef);
            const lng = convertDMSToDD(lngTags, lngRef);
            
            inputs.lat.value = lat.toFixed(6);
            inputs.lng.value = lng.toFixed(6);
            
            updateMapTile();
            fetchAddress(lat, lng);
        }
    });
}

function convertDMSToDD(dms, ref) {
    let dd = dms[0] + dms[1]/60 + dms[2]/3600;
    if (ref == "S" || ref == "W") {
        dd = dd * -1;
    }
    return dd;
}

function loadImage(src) {
    const img = new Image();
    img.onload = () => {
        currentImg = img;
        if (!inputs.date.value) inputs.date.value = toLocalDateTime(new Date());
        setView('editing'); // Use centralized helper
        render();
    };
    img.src = src;
}

function toLocalDateTime(date) {
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function resetApp() {
    currentImg = null;
    inputs.img.value = ''; 
    ctx.clearRect(0, 0, canvas.width, canvas.height); 
    
    // Reset placeholder text
    inputs.msg.innerHTML = '<div class="empty-icon">📷</div><div>Select an image to start</div>';
    
    setView('initial'); // Use centralized helper
}

function toggleAbout() {
    if (aboutSection.classList.contains('d-none')) {
        // Currently hidden -> Show About
        setView('about');
    } else {
        // Currently visible -> Go back
        if (currentImg) {
            setView('editing');
        } else {
            setView('initial');
        }
    }
}

function fetchAddress(lat, lng) {
    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
    .then(res => res.json())
    .then(data => {
        if (data && data.address) {
            inputs.addr2.value = data.display_name;
            const addr = data.address;
            const city = addr.city || addr.town || addr.village || 
                            addr.municipality || addr.hamlet || 
                            addr.suburb || addr.county || "";
            const state = addr.state || "";
            const country = addr.country || "";
            
            inputs.addr1.value = [city, state, country].filter(Boolean).join(", ");
        }
        render();
    })
    .catch(e => {
        console.error("Address fetch error:", e);
        render();
    });
}

function getGPS() {
    if (!navigator.geolocation) {
        alert("Geolocation not supported");
        return;
    }
    inputs.btnGeo.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Locating...';
    navigator.geolocation.getCurrentPosition(
        (pos) => {
            const lat = pos.coords.latitude.toFixed(6);
            const lng = pos.coords.longitude.toFixed(6);
            
            inputs.lat.value = lat;
            inputs.lng.value = lng;
            inputs.date.value = new Date().toISOString().slice(0, 16);
            inputs.btnGeo.innerHTML = '<i class="fas fa-location-arrow"></i> Use Current Location';

            updateMapTile();
            fetchAddress(lat, lng);
            render();
        },
        (err) => {
            alert("Error: " + err.message);
            inputs.btnGeo.innerHTML = '<i class="fas fa-location-arrow"></i> Use Current Location';
        }
    );
}

function updateMapTile() {
    const lat = parseFloat(inputs.lat.value);
    const lng = parseFloat(inputs.lng.value);
    
    if (isNaN(lat) || isNaN(lng)) return;

    const zoom = 15;
    const x = Math.floor((lng + 180) / 360 * Math.pow(2, zoom));
    const y = Math.floor((1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2 * Math.pow(2, zoom));

    const url = `https://tile.openstreetmap.org/${zoom}/${x}/${y}.png`;
    
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => {
        mapTileImg = img;
        render();
    };
    img.onerror = () => {
        mapTileImg = null;
        render();
    };
    img.src = url;
}

function drawMap(ctx, x, y, size) {
    if (mapTileImg) {
        ctx.save();
        ctx.drawImage(mapTileImg, x, y, size, size);
        
        const pinX = x + (size/2);
        const pinY = y + (size/2);
        const pinSize = size * 0.10;

        ctx.shadowColor = "black";
        ctx.shadowBlur = 4;
        
        ctx.fillStyle = "#ff4444";
        ctx.beginPath(); ctx.arc(pinX, pinY - pinSize, pinSize, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(pinX - pinSize, pinY - pinSize); ctx.lineTo(pinX + pinSize, pinY - pinSize); ctx.lineTo(pinX, pinY + pinSize); ctx.fill();
        ctx.fillStyle = "white"; ctx.beginPath(); ctx.arc(pinX, pinY - pinSize, pinSize * 0.4, 0, Math.PI * 2); ctx.fill();
        
        ctx.restore();
    } else {
        ctx.save();
        ctx.fillStyle = "#3a4a38";
        ctx.fillRect(x, y, size, size);
        ctx.strokeStyle = "#5c5c5c";
        ctx.lineWidth = size * 0.05;
        ctx.beginPath(); ctx.moveTo(x + size*0.2, y); ctx.lineTo(x + size*0.2, y + size); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, y + size*0.6); ctx.lineTo(x + size, y + size*0.6); ctx.stroke();
        
        const pinX = x + (size/2);
        const pinY = y + (size/2);
        const pinSize = size * 0.15;
        ctx.fillStyle = "#ff4444"; ctx.beginPath(); ctx.arc(pinX, pinY - pinSize, pinSize, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(pinX - pinSize, pinY - pinSize); ctx.lineTo(pinX + pinSize, pinY - pinSize); ctx.lineTo(pinX, pinY + pinSize); ctx.fill();
        ctx.fillStyle = "white"; ctx.beginPath(); ctx.arc(pinX, pinY - pinSize, pinSize * 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "white"; ctx.font = `bold ${size * 0.1}px sans-serif`; ctx.textAlign = "left"; ctx.fillText("Map", x + 5, y + size - 5);
        ctx.restore();
    }
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const words = text.split(' ');
    let line = '';
    let lineCount = 0;

    for(let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = ctx.measureText(testLine);
        const testWidth = metrics.width;
        
        if (testWidth > maxWidth && n > 0) {
            ctx.fillText(line, x, y);
            line = words[n] + ' ';
            y += lineHeight;
            lineCount++;
            if (lineCount >= maxLines) break;
        } else {
            line = testLine;
        }
    }
    ctx.fillText(line, x, y);
    return y + lineHeight; 
}

function render() {
    if (!currentImg) return;

    canvas.width = currentImg.width;
    canvas.height = currentImg.height;
    ctx.drawImage(currentImg, 0, 0);

    const w = canvas.width;
    const h = canvas.height;
    const baseSize = Math.min(w, h);
    
    const padding = baseSize * 0.02; 
    const boxHeight = baseSize * 0.22;
    const boxWidth = w - (padding * 2);
    const mapSize = boxHeight;
    
    const fontBig = boxHeight * 0.18; 
    const fontMed = boxHeight * 0.13; 
    const fontSmall = boxHeight * 0.11; 

    let boxX = padding;
    let boxY;
    const pos = inputs.pos.value;

    if (pos.includes('bottom')) {
        boxY = h - boxHeight - padding;
    } else {
        boxY = padding;
    }

    const actualBoxWidth = Math.min(boxWidth, baseSize * 0.95);
    if (pos.includes('right')) boxX = w - actualBoxWidth - padding;
    
    ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
    ctx.fillRect(boxX, boxY, actualBoxWidth, boxHeight);

    drawMap(ctx, boxX, boxY, mapSize);

    const textX = boxX + mapSize + (padding);
    let textY = boxY + (padding * 0.8);
    const textMaxWidth = actualBoxWidth - mapSize - (padding * 2);
    
    ctx.fillStyle = "white";
    ctx.textBaseline = "top";
    ctx.shadowColor = "black";
    ctx.shadowBlur = 4;

    ctx.font = `bold ${fontBig}px Arial, sans-serif`;
    ctx.fillText(inputs.addr1.value, textX, textY);
    textY += (fontBig * 1.3);

    ctx.font = `${fontMed}px Arial, sans-serif`;
    const lineVal = wrapText(ctx, inputs.addr2.value, textX, textY, textMaxWidth, (fontMed * 1.3), 2);
    textY = lineVal + (padding * 0.2); 

    ctx.strokeStyle = "#4CAF50"; 
    ctx.lineWidth = Math.max(2, baseSize * 0.003);
    ctx.beginPath();
    ctx.moveTo(textX, textY);
    ctx.lineTo(textX + (textMaxWidth * 0.3), textY);
    ctx.stroke();
    
    textY += (padding * 0.5);

    ctx.font = `${fontSmall}px Arial, sans-serif`;
    const latLngText = `Lat ${inputs.lat.value}  Long ${inputs.lng.value}`;
    ctx.fillText(latLngText, textX, textY);
    textY += (fontSmall * 1.3);

    const d = new Date(inputs.date.value);
    const dateStr = d.toLocaleString('en-GB', { 
        weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit' 
    });
    
    ctx.fillText(dateStr, textX, textY);
}

    function download() {
        if (!currentImg) return;

        inputs.btnDown.disabled = true;
        inputs.btnDown.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Preparing...';

        canvas.toBlob((blob) => {
            if (!blob) {
                inputs.btnDown.disabled = false;
                inputs.btnDown.innerHTML = '<i class="fas fa-share-alt"></i> Share / Download';
                searchStatus.textContent = 'Could not prepare the image.';
                return;
            }

            const file = new File([blob], `Geotag_${Date.now()}.jpg`, { type: 'image/jpeg' });
            const shareData = {
                files: [file],
                title: 'Geotagged Photo',
                text: 'Photo processed with GEO PostNew.in'
            };

            const finish = () => {
                inputs.btnDown.disabled = false;
                inputs.btnDown.innerHTML = '<i class="fas fa-share-alt"></i> Share / Download';
            };

            if (navigator.share && (!navigator.canShare || navigator.canShare(shareData))) {
                navigator.share(shareData)
                    .catch((err) => {
                        if (err.name !== 'AbortError') console.error('Share failed:', err);
                    })
                    .finally(finish);
            } else {
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.download = file.name;
                link.href = url;
                link.click();
                window.setTimeout(() => URL.revokeObjectURL(url), 1000);
                finish();
            }
        }, 'image/jpeg', 0.95);
    }
