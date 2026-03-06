/* Pi via Leibniz Series - JavaScript equivalent of pi-leibniz.stn */

function piLeibniz(n) {
    let s = 0.0;
    for (let i = 0; i < n; i++) {
        const term = 1.0 / (2 * i + 1);
        const sign = i % 2 === 0 ? 1.0 : -1.0;
        s += sign * term;
    }
    return s * 4;
}

const N = 5000000;
const start = performance.now();
const result = piLeibniz(N);
const elapsed = performance.now() - start;
console.log(`pi-leibniz: ${result}`);
console.log(`__time_ms: ${elapsed.toFixed(6)}`);
