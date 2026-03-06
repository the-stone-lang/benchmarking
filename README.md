# Stone Benchmark Suite

Multi-language benchmark suite for the [Stone programming language](https://stone-lang.org). Compares Stone (WASM and LLVM backends) against C, JavaScript, Julia, Python, and MATLAB across 17 benchmarks.

## Benchmarks

| Benchmark | Category | Complexity | Description |
|---|---|---|---|
| nbody | simulation | O(n) | N-body gravitational simulation |
| fibonacci | arithmetic | O(n) | Iterative Fibonacci addition |
| function-calls | function-call | O(n) | Nested function call overhead |
| sum-of-squares | arithmetic | O(n) | Simple hot loop throughput |
| harmonic | arithmetic | O(n) | Harmonic series (FP division) |
| mandelbrot | complex | O(n^2) | Mandelbrot set computation |
| spectral-norm | complex | O(n^2) | Eigenvalue computation |
| sieve | control-flow | O(n log log n) | Prime sieve algorithm |
| integer-calls | function-call | O(n) | Integer function call overhead |
| matrix-multiply | array | O(n^3) | Dense matrix multiplication |
| collatz-sweep | simulation | O(n) | Collatz conjecture sweep |
| recursive-fibonacci | recursion | O(2^n) | Recursive Fibonacci |
| array-sum-reduce | array | O(n) | Array allocation + dot product |
| large-sort | array | O(n log n) | Sort pseudo-random array |
| pi-leibniz | arithmetic | O(n) | Pi via Leibniz series |
| binary-trees | array | O(2^n) | Binary tree build/traverse |
| ray-sphere | complex | O(n^2) | Ray-sphere intersection |

## Languages

Each benchmark is implemented in 6 languages with identical algorithms:

- **Stone** (`.stn`) — compiled to WASM and LLVM
- **C** (`.c`) — compiled with `clang -O3 -march=native`
- **JavaScript** (`.js`) — Node.js with `performance.now()` self-timing
- **Python** (`.py`) — CPython with `time.perf_counter()` self-timing
- **Julia** (`.jl`) — `@elapsed` self-timing, JIT warmup excluded
- **MATLAB** (`.m`) — `tic`/`toc` self-timing, batched execution

## Running

```bash
# Run all benchmarks (all languages, dual-scale complexity analysis)
node run.js

# Run specific benchmarks
node run.js nbody fibonacci mandelbrot

# List available benchmarks
node run.js --list

# Skip languages you don't have installed
node run.js --skip matlab,julia

# Single-scale mode (faster, timing only, no complexity analysis)
node run.js --single-scale

# Configure runs
node run.js --runs 10 --warmup 3

# Filter by category or tag
node run.js --category recursion
node run.js --tag float

# Output JSON
node run.js --json

# Generate markdown report
node run.js --markdown

# Save and compare results
node run.js --save baseline
node run.js --compare results/baseline.json
```

### Requirements

- **Node.js** >= 18 (runner + JS backend)
- **clang** (C backend) — set `CLANG` env var if not on PATH
- **Stone compiler** (WASM/LLVM backends) — optional, install with `npm i stone-lang`
- **Python 3** (Python backend) — optional
- **Julia** (Julia backend) — optional
- **MATLAB** (MATLAB backend) — optional

## Methodology

- **Self-timing**: Each language times only core computation, excluding startup/compilation overhead
- **Dual-scale analysis**: Runs at N1 and N2 to verify algorithmic complexity matches expected O-notation
- **Statistical rigor**: Median of 10 runs with IQR outlier removal, 3 warmup runs discarded
- **Fair comparison**: Same algorithm, same N, same data structures across all languages

## Structure

```
benchmarks/           17 benchmark directories
  nbody/
    nbody.stn         Stone source
    nbody.c           C source
    nbody.js           JavaScript source
    nbody.py           Python source
    nbody.jl           Julia source
    nbody.m            MATLAB source
  ...
run.js                Main benchmark runner
run-scaling.js        Scaling analysis runner
lib/
  config.js           Benchmark registry and configuration
  stats.js            Statistical functions (median, IQR, etc.)
  compare.js          Result comparison utilities
  report.js           Markdown report generator
  sync-params.js      Parameter synchronization utility
```

## Results

See the [full benchmark results](https://stone-lang.org/benchmarks) on the Stone website.

## License

MIT
