/* Ray-Sphere Intersection - JavaScript equivalent of ray-sphere.stn */

function raySphere(width, height, nSpheres) {
    let total = 0;
    for (let py = 0; py < height; py++) {
        let rowHits = 0;
        for (let px = 0; px < width; px++) {
            const dx = (px / width) * 2.0 - 1.0;
            const dy = (py / height) * 2.0 - 1.0;
            const dz = 1.0;
            const dlen = Math.sqrt(dx*dx + dy*dy + dz*dz);
            const ndx = dx/dlen, ndy = dy/dlen, ndz = dz/dlen;

            let found = 0;
            for (let s = 0; s < nSpheres; s++) {
                if (found !== 0) break;
                const ox = 0.0, oy = 0.0, oz = -5.0 - s * 3.0;
                const b = 2.0 * (ndx*ox + ndy*oy + ndz*oz);
                const c = ox*ox + oy*oy + oz*oz - 0.25;
                const disc = b*b - 4.0*c;
                if (disc >= 0) found = 1;
            }
            rowHits += found;
        }
        total += rowHits;
    }
    return total;
}

const N = 200;
const start = performance.now();
const result = raySphere(N, N, 5);
const elapsed = performance.now() - start;
console.log(`ray-sphere: ${result}`);
console.log(`__time_ms: ${elapsed.toFixed(6)}`);
