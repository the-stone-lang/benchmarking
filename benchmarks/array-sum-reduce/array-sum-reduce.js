/* Array Sum-Reduce - JavaScript equivalent of array-sum-reduce.stn */

function arraySumReduce(n) {
    const arr = new Array(n);
    for (let i = 0; i < n; i++) {
        arr[i] = (i * 7 + 13) % 1000;
    }
    let total = 0;
    for (let i = 0; i < n; i++) {
        total += arr[i] * arr[i];
    }
    return total;
}

const N = 100000;
const start = performance.now();
const result = arraySumReduce(N);
const elapsed = performance.now() - start;
console.log(`array-sum-reduce: ${result}`);
console.log(`__time_ms: ${elapsed.toFixed(6)}`);
