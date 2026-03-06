/* Large Sort - JavaScript equivalent of large-sort.stn */

function largeSort(n) {
    const data = new Array(n);
    for (let i = 0; i < n; i++) {
        data[i] = (i * 1103515245 + 12345) % 2147483648;
    }
    data.sort((a, b) => a - b);
    let checksum = 0;
    for (let i = 0; i < 100; i++) {
        checksum += data[i];
    }
    return checksum;
}

const N = 50000;
const start = performance.now();
const result = largeSort(N);
const elapsed = performance.now() - start;
console.log(`large-sort: ${result}`);
console.log(`__time_ms: ${elapsed.toFixed(6)}`);
