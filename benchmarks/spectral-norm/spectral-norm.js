/* Spectral Norm - JavaScript equivalent of spectral-norm.stn */

function spectralNorm(n, iterations) {
    let norm = 0;
    for (let iter = 0; iter < iterations; iter++) {
        let s = 0.0;
        for (let i = 0; i < n; i++) {
            let rs = 0.0;
            for (let j = 0; j < n; j++) {
                const denom = ((i + j) * (i + j + 1)) / 2 + i + 1;
                rs += 1.0 / denom;
            }
            s += rs * rs;
        }
        norm = Math.sqrt(s);
    }
    return norm;
}

const N = 100;
const start = performance.now();
const result = spectralNorm(N, 10);
const elapsed = performance.now() - start;
console.log(`spectral_norm: ${result}`);
console.log(`__time_ms: ${elapsed.toFixed(6)}`);
