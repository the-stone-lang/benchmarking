/* Fibonacci Sequence - JavaScript equivalent of fibonacci.stn */

function fibonacci(n) {
    let a = 0.0, b = 1.0;
    for (let i = 0; i < n; i++) {
        const next = a + b;
        a = b;
        b = next;
    }
    return a;
}

const N = 500000;
const start = performance.now();
const result = fibonacci(N);
const elapsed = performance.now() - start;
console.log(`fibonacci: ${result}`);
console.log(`__time_ms: ${elapsed.toFixed(6)}`);
