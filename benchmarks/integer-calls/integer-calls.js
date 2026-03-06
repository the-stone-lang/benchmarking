/* Integer Calls Benchmark - JavaScript equivalent of integer-calls.stn */

function collatzSteps(n) {
    let val = n, steps = 0;
    while (val > 1) {
        if (val % 2 === 0) val = val / 2;
        else val = 3 * val + 1;
        steps++;
    }
    return steps;
}

function gcd(a, b) {
    let x = a, y = b;
    while (y > 0) { const t = y; y = x % y; x = t; }
    return x;
}

function isPrime(n) {
    if (n < 2) return 0;
    let i = 2;
    while (i * i <= n) {
        if (n % i === 0) return 0;
        i++;
    }
    return 1;
}

function benchIntegerCalls(n) {
    let total = 0;
    for (let i = 1; i <= n; i++) {
        total += collatzSteps(i) + gcd(i, n - i + 1) + isPrime(i);
    }
    return total;
}

const N = 100000;
const start = performance.now();
const result = benchIntegerCalls(N);
const elapsed = performance.now() - start;
console.log(`integer-calls: ${result}`);
console.log(`__time_ms: ${elapsed.toFixed(6)}`);
