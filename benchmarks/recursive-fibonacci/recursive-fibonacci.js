/* Recursive Fibonacci - JavaScript equivalent of recursive-fibonacci.stn */

function fib(n) {
    if (n <= 1) return n;
    return fib(n - 1) + fib(n - 2);
}

const N = 35;
const start = performance.now();
const result = fib(N);
const elapsed = performance.now() - start;
console.log(`recursive-fibonacci: ${result}`);
console.log(`__time_ms: ${elapsed.toFixed(6)}`);
