/**
 * Image Processing Algorithms
 * Operates on ImageData objects (contains width, height, and data array [r,g,b,a, r,g,b,a...])
 */

const ImageProcessing = {
    // 1. Grayscale (Luminosity Method)
    grayscale: function(imageData) {
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            // Luminosity formula
            const gray = 0.299 * r + 0.587 * g + 0.114 * b;
            data[i] = data[i + 1] = data[i + 2] = gray;
        }
        return imageData;
    },

    // 2. Invert Colors
    invert: function(imageData) {
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
            data[i]     = 255 - data[i];     // r
            data[i + 1] = 255 - data[i + 1]; // g
            data[i + 2] = 255 - data[i + 2]; // b
        }
        return imageData;
    },

    // 3. Sepia
    sepia: function(imageData) {
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i], g = data[i + 1], b = data[i + 2];
            data[i]     = Math.min(255, (r * 0.393) + (g * 0.769) + (b * 0.189)); // tr
            data[i + 1] = Math.min(255, (r * 0.349) + (g * 0.686) + (b * 0.168)); // tg
            data[i + 2] = Math.min(255, (r * 0.272) + (g * 0.534) + (b * 0.131)); // tb
        }
        return imageData;
    },

    // 4. Brightness (Increases by fixed value, e.g., 40)
    brightness: function(imageData) {
        const amount = 40;
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
            data[i]     = Math.min(255, Math.max(0, data[i] + amount));
            data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + amount));
            data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + amount));
        }
        return imageData;
    },

    // 5. Contrast (Increases by fixed multiplier)
    contrast: function(imageData) {
        const factor = 1.5; // (259 * (contrast + 255)) / (255 * (259 - contrast)) simplified
        const data = imageData.data;
        for (let i = 0; i < data.length; i += 4) {
            data[i]     = parseInt(Math.min(255, Math.max(0, factor * (data[i] - 128) + 128)));
            data[i + 1] = parseInt(Math.min(255, Math.max(0, factor * (data[i + 1] - 128) + 128)));
            data[i + 2] = parseInt(Math.min(255, Math.max(0, factor * (data[i + 2] - 128) + 128)));
        }
        return imageData;
    },

    // 6. Thresholding (Binarize based on mean)
    threshold: function(imageData) {
        const data = imageData.data;
        const thresholdVal = 127;
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i], g = data[i + 1], b = data[i + 2];
            const v = (0.2126 * r + 0.7152 * g + 0.0722 * b >= thresholdVal) ? 255 : 0;
            data[i] = data[i + 1] = data[i + 2] = v;
        }
        return imageData;
    },

    // Helper for Convolution
    convolute: function(imageData, weights, opaque) {
        const side = Math.round(Math.sqrt(weights.length));
        const halfSide = Math.floor(side / 2);
        const src = imageData.data;
        const sw = imageData.width;
        const sh = imageData.height;
        // Output dimensions
        const w = sw;
        const h = sh;
        
        const output = new ImageData(w, h);
        const dst = output.data;
        
        const alphaFac = opaque ? 1 : 0;

        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                const sy = y;
                const sx = x;
                const dstOff = (y * w + x) * 4;
                let r = 0, g = 0, b = 0, a = 0;
                
                for (let cy = 0; cy < side; cy++) {
                    for (let cx = 0; cx < side; cx++) {
                        const scy = sy + cy - halfSide;
                        const scx = sx + cx - halfSide;
                        if (scy >= 0 && scy < sh && scx >= 0 && scx < sw) {
                            const srcOff = (scy * sw + scx) * 4;
                            const wt = weights[cy * side + cx];
                            r += src[srcOff] * wt;
                            g += src[srcOff + 1] * wt;
                            b += src[srcOff + 2] * wt;
                            a += src[srcOff + 3] * wt;
                        }
                    }
                }
                dst[dstOff] = r;
                dst[dstOff + 1] = g;
                dst[dstOff + 2] = b;
                dst[dstOff + 3] = a + alphaFac * (255 - a);
            }
        }
        return output;
    },

    // 7. Gaussian Blur 3x3
    gaussianBlur: function(imageData) {
        const weights = [
            1/16, 2/16, 1/16,
            2/16, 4/16, 2/16,
            1/16, 2/16, 1/16
        ];
        return this.convolute(imageData, weights, true);
    },

    // 8. Sharpen
    sharpen: function(imageData) {
        const weights = [
            0, -1, 0,
           -1,  5,-1,
            0, -1, 0
        ];
        return this.convolute(imageData, weights, true);
    },

    // 9. Edge Detection (Simple pseudo-Sobel map)
    edgeDetection: function(imageData) {
        const weights = [
            -1, -1, -1,
            -1,  8, -1,
            -1, -1, -1
        ];
        return this.convolute(imageData, weights, true);
    },

    // 10. Emboss
    emboss: function(imageData) {
        const weights = [
            -2, -1,  0,
            -1,  1,  1,
             0,  1,  2
        ];
        return this.convolute(imageData, weights, true);
    },

    // 11. Pixelate (Block size 10)
    pixelate: function(imageData) {
        const size = 10;
        const data = imageData.data;
        const w = imageData.width;
        const h = imageData.height;

        for (let y = 0; y < h; y += size) {
            for (let x = 0; x < w; x += size) {
                const off = (y * w + x) * 4;
                const r = data[off];
                const g = data[off + 1];
                const b = data[off + 2];

                for (let py = 0; py < size; py++) {
                    for (let px = 0; px < size; px++) {
                        if (x + px < w && y + py < h) {
                            const pOff = ((y + py) * w + (x + px)) * 4;
                            data[pOff] = r;
                            data[pOff + 1] = g;
                            data[pOff + 2] = b;
                        }
                    }
                }
            }
        }
        return imageData;
    }
};
