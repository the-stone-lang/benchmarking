/* Collatz Sweep - JavaScript equivalent of collatz-sweep.stn */

function collatzSteps(n) {
    let steps = 0, val = n;
    while (val > 1) {
        if (val % 2 === 0) val = val / 2;
        else val = 3 * val + 1;
        steps++;
    }
    return steps;
}

const N = 10000;
const start = performance.now();
let total = 0;
for (let i = 1; i <= N; i++) {
    total += collatzSteps(i);
}
const elapsed = performance.now() - start;

console.log(`collatz-sweep: ${total}`);
console.log(`__time_ms: ${elapsed.toFixed(6)}`);
