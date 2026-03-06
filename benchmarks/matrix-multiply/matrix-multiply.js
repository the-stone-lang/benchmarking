/* Matrix Multiply - JavaScript equivalent of matrix-multiply.stn */

const N = 50;
const n = N;

const a = [];
const b = [];
for (let i = 0; i < n; i++) {
    a[i] = [];
    b[i] = [];
    for (let j = 0; j < n; j++) {
        a[i][j] = (i * n + j) % 97 + 1;
        b[i][j] = (j * n + i) % 53 + 1;
    }
}

const start = performance.now();
let total = 0;
for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
        let dot = 0;
        for (let k = 0; k < n; k++) {
            dot += a[i][k] * b[k][j];
        }
        total += dot;
    }
}
const elapsed = performance.now() - start;

console.log(`matrix-multiply: ${total}`);
console.log(`__time_ms: ${elapsed.toFixed(6)}`);
