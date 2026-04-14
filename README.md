# Into The Unknown

**Into The Unknown** is an interactive, native browser-based platform dedicated to image processing research. Built entirely using vanilla HTML5, CSS3, and JavaScript, it leverages the raw power of the HTML5 Canvas API to apply 11 different algorithmic manipulations to image data without any external framework overhead.

## Features

- **10+ Custom Image Algorithms**: Apply direct spatial filtering and channel manipulation including: Grayscale, Invert, Sepia, Brightness, Contrast, Threshold, Gaussian Blur, Sharpen, Edge Detection, Emboss, and Pixelate.
- **Dynamic RGB Histogram**: A real-time updating graph that visualizes the Red, Green, and Blue intensity distribution of the processed image.
- **Interactive Pixel Inspector**: Hover over any pixel to instantly read its exact `(X, Y)` spatial coordinates, `(R, G, B)` breakdown, and Hexadecimal value.
- **Export Capabilities**: Easily download your processed algorithmic output as a `.png` file.
- **Premium UI**: Uses modern dark aesthetic with glassmorphism overlays and CSS variables.

## Tech Stack

This project was intentionally built natively to allow direct study of the underlying image processing mathematics:
- **HTML5**: Structural layout and Canvas elements.
- **CSS3**: Variables, Flexbox, CSS Grid, and custom animations.
- **JavaScript (ES6+)**: `Uint8Array` pixel-level manipulation and 2D Context convolution matrices.

## How to Use

Since it relies entirely upon native Web APIs, no local server (e.g. Node.js or Python) is required!

1. Clone or download this repository.
2. Navigate to the project folder.
3. Open `index.html` directly in any modern web browser (Edge, Chrome, Firefox, Safari).
4. Click **Upload Image** and begin your research!

## Project Structure

- `index.html`: The main user interface and layout.
- `styles.css`: All styling tokens and visual aesthetics.
- `processing.js`: The mathematical algorithms. Study the `convolute()` helper function and individual algorithm loops here.
- `main.js`: Handles DOM bindings, file reading, canvas updating, and the interactive overlay logic (Inspector/Histogram).

## License

This project is open-source and free to be used for educational and research purposes.
