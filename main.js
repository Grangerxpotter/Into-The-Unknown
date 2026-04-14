// DOM Elements
const imageUpload = document.getElementById('imageUpload');
const sourceCanvas = document.getElementById('sourceCanvas');
const displayCanvas = document.getElementById('displayCanvas');
const sourceCtx = sourceCanvas.getContext('2d', { willReadFrequently: true });
const displayCtx = displayCanvas.getContext('2d', { willReadFrequently: true });

const resetBtn = document.getElementById('resetBtn');
const downloadBtn = document.getElementById('downloadBtn');
const filterBtns = document.querySelectorAll('.filter-btn');
const placeholderText = document.getElementById('placeholderText');

const histogramCanvas = document.getElementById('histogramCanvas');
const histCtx = histogramCanvas.getContext('2d');

// Inspector Elements
const colorPreview = document.getElementById('colorPreview');
const valX = document.getElementById('valX');
const valY = document.getElementById('valY');
const valR = document.getElementById('valR');
const valG = document.getElementById('valG');
const valB = document.getElementById('valB');
const valHex = document.getElementById('valHex');

let originalImage = null; // Stores the HTML Image Object

// --- Initialization & File Handling ---

imageUpload.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(event) {
        const img = new Image();
        img.onload = function() {
            originalImage = img;
            
            // Set canvas dimensions
            sourceCanvas.width = displayCanvas.width = img.width;
            sourceCanvas.height = displayCanvas.height = img.height;
            
            // Draw original to source
            sourceCtx.drawImage(img, 0, 0);
            
            // Draw original to display (initially unaltered)
            displayCtx.drawImage(img, 0, 0);
            
            // UI Updates
            placeholderText.style.display = 'none';
            enableControls();
            
            // Initial Analytics
            updateHistogram();
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
});

function enableControls() {
    resetBtn.disabled = false;
    downloadBtn.disabled = false;
    filterBtns.forEach(btn => btn.disabled = false);
}

// --- Filtering Logic ---

filterBtns.forEach(btn => {
    btn.addEventListener('click', function() {
        if (!originalImage) return;

        // Reset styling
        filterBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');

        // Always start from original image
        const imgData = sourceCtx.getImageData(0, 0, sourceCanvas.width, sourceCanvas.height);
        
        // Apply filter using processing.js
        const filterName = this.getAttribute('data-filter');
        let processedData;
        
        // Check if filter exists
        if (ImageProcessing[filterName]) {
             // For convolution operations over large images, it might block the thread briefly.
             // In a true production app, use WebWorkers, but here we run natively.
             processedData = ImageProcessing[filterName](imgData);
        } else {
             processedData = imgData; // fallback
        }

        // Output to display canvas
        displayCtx.putImageData(processedData, 0, 0);
        
        // Update analytics based on new visual
        updateHistogram();
    });
});

resetBtn.addEventListener('click', function() {
    if (!originalImage) return;
    
    // Reset active states
    filterBtns.forEach(b => b.classList.remove('active'));
    
    // Draw original image back
    displayCtx.drawImage(originalImage, 0, 0);
    
    // Reset histogram
    updateHistogram();
});

downloadBtn.addEventListener('click', function() {
    if (!originalImage) return;
    const link = document.createElement('a');
    link.download = 'processed_image.png';
    link.href = displayCanvas.toDataURL('image/png');
    link.click();
});

// --- Analytics: Histogram ---

function updateHistogram() {
    const w = displayCanvas.width;
    const h = displayCanvas.height;
    if(w === 0 || h === 0) return;

    const imgData = displayCtx.getImageData(0, 0, w, h).data;
    
    // Initialize bins for R, G, B
    const binsR = new Array(256).fill(0);
    const binsG = new Array(256).fill(0);
    const binsB = new Array(256).fill(0);

    for (let i = 0; i < imgData.length; i += 4) {
        binsR[imgData[i]]++;
        binsG[imgData[i+1]]++;
        binsB[imgData[i+2]]++;
    }

    // Find max value to scale graph
    const maxVal = Math.max(Math.max(...binsR), Math.max(...binsG), Math.max(...binsB));

    // Clear histogram canvas
    histCtx.clearRect(0, 0, histogramCanvas.width, histogramCanvas.height);
    histCtx.globalCompositeOperation = "screen";

    const drawLine = (bins, color) => {
        histCtx.beginPath();
        histCtx.moveTo(0, histogramCanvas.height);
        
        for(let i=0; i<256; i++) {
            const pct = bins[i] / maxVal;
            const x = (i / 256) * histogramCanvas.width;
            const y = histogramCanvas.height - (pct * histogramCanvas.height);
            histCtx.lineTo(x, y);
        }
        
        histCtx.strokeStyle = color;
        histCtx.lineWidth = 1.5;
        histCtx.stroke();
    };

    // Draw lines
    drawLine(binsR, '#ff3366'); // Red
    drawLine(binsG, '#06d6a0'); // Green
    drawLine(binsB, '#3a86ff'); // Blue
}

// --- Analytics: Pixel Inspector ---

displayCanvas.addEventListener('mousemove', function(e) {
    if (!originalImage) return;

    // Get exact cursor coordinate within canvas
    const rect = displayCanvas.getBoundingClientRect();
    
    // Calculate scale because the CSS might scale the canvas down
    const scaleX = displayCanvas.width / rect.width;
    const scaleY = displayCanvas.height / rect.height;

    const x = Math.floor((e.clientX - rect.left) * scaleX);
    const y = Math.floor((e.clientY - rect.top) * scaleY);

    // Bounds check
    if(x >= 0 && x < displayCanvas.width && y >= 0 && y < displayCanvas.height) {
        const pixel = displayCtx.getImageData(x, y, 1, 1).data;
        const r = pixel[0];
        const g = pixel[1];
        const b = pixel[2];

        // Format to hex
        const toHex = c => c.toString(16).padStart(2, '0').toUpperCase();
        const hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;

        // Update UI
        valX.textContent = x;
        valY.textContent = y;
        valR.textContent = r;
        valG.textContent = g;
        valB.textContent = b;
        valHex.textContent = hex;
        colorPreview.style.backgroundColor = hex;
    }
});
