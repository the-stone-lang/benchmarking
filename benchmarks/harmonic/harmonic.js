/* Harmonic Series - JavaScript equivalent of harmonic.stn */

function harmonic(n) {
    let s = 0.0;
    for (let i = 1; i <= n; i++) {
        s += 1.0 / i;
    }
    return s;
}

const N = 1000000;
const start = performance.now();
const result = harmonic(N);
const elapsed = performance.now() - start;
console.log(`harmonic: ${result}`);
console.log(`__time_ms: ${elapsed.toFixed(6)}`);
