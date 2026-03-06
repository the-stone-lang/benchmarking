/* Sieve of Eratosthenes - JavaScript equivalent of sieve.stn */

function sieveCount(limit) {
    let count = 0;
    for (let n = 2; n <= limit; n++) {
        let prime = true;
        let d = 2;
        while (d * d <= n) {
            if (n % d === 0) { prime = false; break; }
            d++;
        }
        if (prime) count++;
    }
    return count;
}

const N = 50000;
const start = performance.now();
const result = sieveCount(N);
const elapsed = performance.now() - start;
console.log(`sieve: ${result}`);
console.log(`__time_ms: ${elapsed.toFixed(6)}`);
