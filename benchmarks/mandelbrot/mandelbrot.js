/* Mandelbrot Set - JavaScript equivalent of mandelbrot.stn */

function mandelbrot(width, height, maxIter) {
    let pixels = 0;
    for (let py = 0; py < height; py++) {
        for (let px = 0; px < width; px++) {
            const x0 = (px / width) * 3.5 - 2.5;
            const y0 = (py / height) * 2.0 - 1.0;

            let x = 0.0, y = 0.0, i = 0;
            while (x*x + y*y <= 4 && i < maxIter) {
                const xtemp = x*x - y*y + x0;
                y = 2*x*y + y0;
                x = xtemp;
                i++;
            }

            if (i === maxIter) pixels++;
        }
    }
    return pixels;
}

const N = 200;
const start = performance.now();
const result = mandelbrot(N, N, 100);
const elapsed = performance.now() - start;
console.log(`mandelbrot: ${result}`);
console.log(`__time_ms: ${elapsed.toFixed(6)}`);
