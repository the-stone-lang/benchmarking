/* Function Call Overhead - JavaScript equivalent of function-calls.stn */

function add(a, b) { return a + b; }
function mul(a, b) { return a * b; }
function compute(x) { return add(mul(x, x), mul(add(x, 1), add(x, 2))); }

function callOverhead(n) {
    let s = 0;
    for (let i = 0; i < n; i++) {
        s += compute(i);
    }
    return s;
}

const N = 500000;
const start = performance.now();
const result = callOverhead(N);
const elapsed = performance.now() - start;
console.log(`calls: ${result}`);
console.log(`__time_ms: ${elapsed.toFixed(6)}`);
