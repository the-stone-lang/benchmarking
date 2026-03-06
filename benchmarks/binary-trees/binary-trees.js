/* Binary Trees - JavaScript equivalent of binary-trees.stn */

function makeTree(depth) {
    let s = 1;
    for (let i = 0; i < depth; i++) {
        s = s * 2 + 1;
    }
    return s;
}

function benchTrees(maxDepth) {
    let total = 0;
    let d = 4;
    while (d <= maxDepth) {
        const iterations = 2 ** (maxDepth - d);
        let subtotal = 0;
        for (let i = 0; i < iterations; i++) {
            subtotal += makeTree(d);
        }
        total += subtotal;
        d += 2;
    }
    return total;
}

const N = 18;
const start = performance.now();
const result = benchTrees(N);
const elapsed = performance.now() - start;
console.log(`binary-trees: ${result}`);
console.log(`__time_ms: ${elapsed.toFixed(6)}`);
