#!/usr/bin/env node

/**
 * Stone Scaling Analysis — Multi-Point Complexity Verification
 *
 * Runs a representative set of benchmarks at 5 different N values to produce
 * scaling curves that visually verify O(f(n)) complexity.
 *
 * Output: results/scaling.json — consumed by the website BenchmarksPage.
 *
 * Usage:
 *   node run-scaling.js                    # run all scaling benchmarks (LLVM + C)
 *   node run-scaling.js --backends wasm    # include specific backends
 *   node run-scaling.js nbody mandelbrot   # run specific benchmarks
 *   node run-scaling.js --points 7         # more data points (default: 5)
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'fs';
import { resolve, join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
import { BENCHMARK_REGISTRY, PATHS } from './lib/config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Import runner helpers from run.js by extracting key functions
// (We re-implement the minimal subset needed for scaling)

const DIM = '\x1b[2m', RST = '\x1b[0m', BOLD = '\x1b[1m', CYAN = '\x1b[36m', GREEN = '\x1b[32m', YELLOW = '\x1b[33m';

function fmtMs(ms) {
  if (ms < 0.001) return '<1us';
  if (ms < 1) return `${(ms * 1000).toFixed(0)}us`;
  if (ms < 10) return `${ms.toFixed(2)}ms`;
  if (ms < 1000) return `${ms.toFixed(1)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

function injectN(source, N) {
  return source.replace(/^(\s*N\s*=\s*)\d+/m, `$1${N}`);
}

function injectNC(source, N) {
  return source.replace(/(int\s+N\s*=\s*)\d+/m, `$1${N}`);
}

function parseSelfTime(lines) {
  for (const line of lines) {
    const m = line.match(/^__time_ms:\s+([\d.]+)/);
    if (m) return parseFloat(m[1]);
  }
  return null;
}

// Scaling-specific benchmark configs: which N points to test.
// We generate N points geometrically spaced between Nmin and Nmax.
function getScalingPoints(reg, numPoints) {
  const N1 = reg.params.N;
  const N2 = reg.params.N2;
  // Scale from N1/4 to N2 in geometric steps
  const Nmin = Math.max(1, Math.floor(N1 / 4));
  const Nmax = N2;
  const points = [];
  for (let i = 0; i < numPoints; i++) {
    const t = i / (numPoints - 1);
    const n = Math.round(Nmin * Math.pow(Nmax / Nmin, t));
    // Avoid duplicates
    if (points.length === 0 || n !== points[points.length - 1]) {
      points.push(n);
    }
  }
  return points;
}

async function main() {
  const args = process.argv.slice(2);

  let numPoints = 5;
  const requestedNames = [];
  const requestedBackends = new Set();

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--points' && args[i + 1]) { numPoints = parseInt(args[++i], 10) || 5; }
    else if (args[i] === '--backends' && args[i + 1]) {
      for (const b of args[++i].split(',')) requestedBackends.add(b.trim());
    }
    else if (!args[i].startsWith('--')) { requestedNames.push(args[i]); }
  }

  const backends = requestedBackends.size ? [...requestedBackends] : ['llvm', 'c'];

  // Discover benchmarks
  const benchDir = PATHS.BENCHMARKS_DIR;
  const allBenchmarks = [];
  for (const name of Object.keys(BENCHMARK_REGISTRY)) {
    const dir = join(benchDir, name);
    try { statSync(dir); } catch { continue; }
    const stnFile = join(dir, `${name}.stn`);
    const cFile = join(dir, `${name}.c`);
    allBenchmarks.push({
      name,
      stnFile: existsSync(stnFile) ? stnFile : null,
      cFile: existsSync(cFile) ? cFile : null,
    });
  }

  // Select representative benchmarks (one per complexity class)
  const SCALING_SET = [
    'harmonic',           // O(n) — pure FP loop
    'collatz-sweep',      // O(n) — conditional integer
    'mandelbrot',         // O(n^2) — nested FP
    'spectral-norm',      // O(n^2) — nested FP with sqrt
    'matrix-multiply',    // O(n^3) — triple nested
    'large-sort',         // O(n*log(n)) — sort
    'sieve',              // O(n*log(log(n))) — prime sieve
    'recursive-fibonacci',// O(2^n) — exponential
  ];

  let benchmarks = requestedNames.length
    ? allBenchmarks.filter(b => requestedNames.includes(b.name))
    : allBenchmarks.filter(b => SCALING_SET.includes(b.name));

  console.log(`${BOLD}Stone Scaling Analysis${RST} — ${numPoints} points per benchmark`);
  console.log(`${DIM}Backends: ${backends.join(', ')}${RST}`);
  console.log(`${DIM}Benchmarks: ${benchmarks.map(b => b.name).join(', ')}${RST}\n`);

  // We need the Stone compiler for WASM/LLVM
  let StoneCompiler;
  if (backends.includes('wasm') || backends.includes('llvm')) {
    const stonePath = resolve(__dirname, '..', 'index.js');
    const mod = await import(stonePath);
    StoneCompiler = mod.StoneCompiler || mod.default?.StoneCompiler;
  }

  const results = [];

  for (const bench of benchmarks) {
    const reg = BENCHMARK_REGISTRY[bench.name];
    if (!reg) continue;

    const points = getScalingPoints(reg, numPoints);
    console.log(`${BOLD}${CYAN}[${bench.name}]${RST} ${DIM}${reg.complexity} — N: ${points.join(', ')}${RST}`);

    const entry = {
      name: bench.name,
      complexity: reg.complexity,
      points: [],
    };

    for (const N of points) {
      const pointData = { N, backends: {} };

      for (const backend of backends) {
        try {
          let timeMs = null;

          if (backend === 'llvm' && bench.stnFile) {
            const source = injectN(readFileSync(bench.stnFile, 'utf-8'), N);
            const compiler = new StoneCompiler();
            const result = compiler.compile(source, { backend: 'llvm', optimizationLevel: 2 });
            if (!result.success) { pointData.backends[backend] = null; continue; }

            // Write IR, compile, run
            const irPath = join(PATHS.LLVM_BUILD_DIR, `${bench.name}_scale.ll`);
            const exePath = join(PATHS.LLVM_BUILD_DIR, `${bench.name}_scale`);
            mkdirSync(PATHS.LLVM_BUILD_DIR, { recursive: true });
            writeFileSync(irPath, result.output);

            const runtimeC = resolve(__dirname, '..', 'core', 'backends', 'llvm', 'runtime.c');
            try {
              execSync(`clang -O3 -march=native "${irPath}" "${runtimeC}" -o "${exePath}" -lm`, {
                encoding: 'utf-8', timeout: 30000, stdio: 'pipe',
              });
            } catch {
              pointData.backends[backend] = null; continue;
            }

            const stdout = execSync(`"${exePath}"`, { encoding: 'utf-8', timeout: 120000, env: { ...process.env, STONE_TIMER: '1' } });
            const lines = stdout.trim().split('\n').map(l => l.trim()).filter(Boolean);
            timeMs = parseSelfTime(lines);

          } else if (backend === 'wasm' && bench.stnFile) {
            const source = injectN(readFileSync(bench.stnFile, 'utf-8'), N);
            const compiler = new StoneCompiler();
            const result = compiler.compile(source, { backend: 'wasm', optimizationLevel: 2 });
            if (!result.success) { pointData.backends[backend] = null; continue; }

            const wasmBinary = result.output;
            const { instance } = await WebAssembly.instantiate(wasmBinary, compiler.getWasmImports?.() || {});

            // Warmup
            for (let w = 0; w < 2; w++) {
              try { instance.exports._start?.(); } catch {}
            }

            // Measure (3 runs, take median)
            const times = [];
            for (let r = 0; r < 3; r++) {
              const t0 = performance.now();
              try { instance.exports._start?.(); } catch {}
              times.push(performance.now() - t0);
            }
            times.sort((a, b) => a - b);
            timeMs = times[Math.floor(times.length / 2)];

          } else if (backend === 'c' && bench.cFile) {
            const source = injectNC(readFileSync(bench.cFile, 'utf-8'), N);
            const tmpPath = join(PATHS.C_BUILD_DIR, `${bench.name}_scale.c`);
            const exePath = join(PATHS.C_BUILD_DIR, `${bench.name}_scale`);
            mkdirSync(PATHS.C_BUILD_DIR, { recursive: true });
            writeFileSync(tmpPath, source);

            try {
              execSync(`clang -O3 -march=native "${tmpPath}" -o "${exePath}" -lm`, {
                encoding: 'utf-8', timeout: 30000, stdio: 'pipe',
              });
            } catch {
              pointData.backends[backend] = null; continue;
            }

            const stdout = execSync(`"${exePath}"`, { encoding: 'utf-8', timeout: 120000 });
            const lines = stdout.trim().split('\n').map(l => l.trim()).filter(Boolean);
            timeMs = parseSelfTime(lines);
          }

          pointData.backends[backend] = timeMs;

          if (timeMs !== null) {
            process.stdout.write(`  ${backend.toUpperCase()} N=${N}: ${fmtMs(timeMs)}  `);
          }
        } catch (err) {
          pointData.backends[backend] = null;
        }
      }
      console.log();
      entry.points.push(pointData);
    }

    results.push(entry);
    console.log();
  }

  // Save
  mkdirSync(PATHS.RESULTS_DIR, { recursive: true });
  const outPath = join(PATHS.RESULTS_DIR, 'scaling.json');
  const data = {
    version: 1,
    timestamp: new Date().toISOString(),
    numPoints,
    backends,
    benchmarks: results,
  };
  writeFileSync(outPath, JSON.stringify(data, null, 2));
  console.log(`${GREEN}Saved to ${outPath}${RST}`);
}

main().catch(err => {
  console.error('Scaling runner failed:', err);
  process.exit(1);
});
