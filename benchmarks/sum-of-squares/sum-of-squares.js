/* Sum of Squares - JavaScript equivalent of sum-of-squares.stn */

function sumOfSquares(n) {
    let s = 0;
    for (let i = 1; i <= n; i++) {
        s += i * i;
    }
    return s;
}

const N = 10000000;
const start = performance.now();
const result = sumOfSquares(N);
const elapsed = performance.now() - start;
console.log(`sum_sq: ${result}`);
console.log(`__time_ms: ${elapsed.toFixed(6)}`);
