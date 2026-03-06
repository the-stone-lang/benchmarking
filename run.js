#!/usr/bin/env node

/**
 * Stone Benchmark Suite v3.1
 *
 * Multi-language benchmark runner with dual-scale complexity analysis.
 * Runs each benchmark at two different N values, then compares the observed
 * growth ratio against the expected O-notation complexity.
 *
 * Backends: Stone (WASM, LLVM), C, JavaScript (Node.js), Julia, Python, MATLAB
 *
 * Stone backends (WASM, LLVM) require the Stone compiler to be installed.
 * External language backends (C, JS, Python, Julia, MATLAB) are self-contained.
 *
 * Usage:
 *   node run.js                          # run all benchmarks (dual-scale)
 *   node run.js nbody fibonacci          # run specific benchmarks
 *   node run.js --list                   # list available benchmarks
 *   node run.js --runs 10 --warmup 3     # configure iterations
 *   node run.js --json                   # JSON to stdout
 *   node run.js --save baseline          # save named result
 *   node run.js --category recursion     # filter by category
 *   node run.js --tag float              # filter by tag
 *   node run.js --single-scale           # skip N2 (faster, timing only)
 *   node run.js --skip matlab,julia      # skip languages
 *   node run.js --compare results/baseline.json
 *   node run.js --markdown               # generate report
 */

import { readFileSync, readdirSync, existsSync, statSync, writeFileSync, unlinkSync, mkdirSync } from 'fs';
import { join, dirname, resolve, isAbsolute, basename } from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
import { tmpdir } from 'os';
import { performance } from 'perf_hooks';
import { summary } from './lib/stats.js';
import { PATHS, BENCHMARK_REGISTRY, getMachineInfo, filterByCategory, filterByTag } from './lib/config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const BENCHMARKS_DIR = resolve(__dirname, 'benchmarks');

// Try to import Stone compiler (optional — only needed for WASM/LLVM backends)
let compileToWasm, compileToLLVM, buildWasmImports, FileSystemAdapter;
let stoneAvailable = false;
try {
  const stone = await import('stone-lang/compiler');
  compileToWasm = stone.compileToWasm;
  compileToLLVM = stone.compileToLLVM;
  const wasmMod = await import('stone-lang/wasm-runtime');
  buildWasmImports = wasmMod.buildWasmImports;
  const adapterMod = await import('stone-lang/adapters');
  FileSystemAdapter = adapterMod.FileSystemAdapter;
  stoneAvailable = true;
} catch {
  // Stone compiler not available — WASM/LLVM backends will be skipped
}

// Terminal colors
const _color = process.stdout.isTTY && !process.env.NO_COLOR;
const BOLD   = _color ? '\x1b[1m'  : '';
const DIM    = _color ? '\x1b[2m'  : '';
const RED    = _color ? '\x1b[31m' : '';
const GREEN  = _color ? '\x1b[32m' : '';
const YELLOW = _color ? '\x1b[33m' : '';
const CYAN   = _color ? '\x1b[36m' : '';
const RST    = _color ? '\x1b[0m'  : '';

// Clang path — uses PATH by default, override with CLANG env var
const CLANG = process.env.CLANG || 'clang';

// All backends in display order
const ALL_BACKENDS = ['wasm', 'llvm', 'c', 'js', 'julia', 'python', 'matlab'];

// ============================================================================
// FORMATTING
// ============================================================================

function fmtMs(ms) {
  if (ms == null || isNaN(ms)) return '-';
  if (ms < 0.001) return `${(ms * 1e6).toFixed(0)}ns`;
  if (ms < 1) return `${(ms * 1000).toFixed(0)}us`;
  if (ms < 1000) return `${ms.toFixed(1)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

// ============================================================================
// DISCOVER BENCHMARKS
// ============================================================================

function discoverBenchmarks() {
  const benchmarks = [];
  for (const entry of readdirSync(BENCHMARKS_DIR)) {
    const dir = join(BENCHMARKS_DIR, entry);
    if (!statSync(dir).isDirectory()) continue;
    const stnFile = join(dir, `${entry}.stn`);
    const cFile = join(dir, `${entry}.c`);
    const jsFile = join(dir, `${entry}.js`);
    const pyFile = join(dir, `${entry}.py`);
    const jlFile = join(dir, `${entry}.jl`);
    const mName = entry.replace(/-/g, '_');
    const mFile = join(dir, `${mName}.m`);
    if (existsSync(stnFile)) {
      benchmarks.push({
        name: entry,
        stnFile,
        cFile: existsSync(cFile) ? cFile : null,
        jsFile: existsSync(jsFile) ? jsFile : null,
        pyFile: existsSync(pyFile) ? pyFile : null,
        jlFile: existsSync(jlFile) ? jlFile : null,
        mFile: existsSync(mFile) ? mFile : null,
      });
    }
  }
  const order = Object.keys(BENCHMARK_REGISTRY);
  benchmarks.sort((a, b) => {
    const ai = order.indexOf(a.name);
    const bi = order.indexOf(b.name);
    return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
  });
  return benchmarks;
}

// ============================================================================
// OUTPUT PARSING
// ============================================================================

function parseResult(lines) {
  for (const line of lines) {
    const m = line.match(/^[\w_-]+:\s+(.+)$/);
    if (m && !line.startsWith('__time_ms:')) return m[1].trim();
  }
  return null;
}

function parseSelfTime(lines) {
  for (const line of lines) {
    const m = line.match(/^__time_ms:\s+([\d.]+)/);
    if (m) return parseFloat(m[1]);
  }
  return null;
}

// ============================================================================
// PARAM INJECTION — replace `N = <number>` in source with config value.
// ============================================================================

function injectN(source, N) {
  return source.replace(/^(\s*N\s*=\s*)\d+/m, `$1${N}`);
}

function injectNC(source, N) {
  return source.replace(/(int\s+N\s*=\s*)\d+/m, `$1${N}`);
}

function injectNJS(source, N) {
  return source.replace(/(const\s+N\s*=\s*)\d+/m, `$1${N}`);
}

function injectNM(source, N) {
  return source.replace(/^(N\s*=\s*)\d+/m, `$1${N}`);
}

// ============================================================================
// WASM RUNNER (requires Stone compiler)
// ============================================================================

async function runWASM(stnFile, N, config) {
  if (!stoneAvailable) return { error: 'Stone compiler not installed (npm i stone-lang)' };
  const source = injectN(readFileSync(stnFile, 'utf-8'), N);

  let compileResult;
  try {
    compileResult = compileToWasm(source, {
      sourceFile: stnFile,
      fileLoader: (path) => readFileSync(path, 'utf-8'),
    });
  } catch (e) {
    return { error: `Compile: ${e.message}` };
  }

  const { binary } = compileResult.output;
  if (!binary) return { error: 'No WASM binary' };
  const wasmModule = await WebAssembly.compile(binary);

  for (let i = 0; i < config.warmup; i++) {
    const ctx = { print: () => {}, fileSystemAdapter: new FileSystemAdapter() };
    const imports = buildWasmImports(ctx);
    const inst = await WebAssembly.instantiate(wasmModule, imports);
    ctx._wasmInstance = inst;
    try { inst.exports._start?.(); } catch {}
  }

  const times = [];
  let lastResult = null;
  for (let i = 0; i < config.runs; i++) {
    const output = [];
    const ctx = { print: (t) => output.push(String(t)), fileSystemAdapter: new FileSystemAdapter() };
    const imports = buildWasmImports(ctx);
    ctx._wasmInstance = null;
    const inst = await WebAssembly.instantiate(wasmModule, imports);
    ctx._wasmInstance = inst;

    const start = performance.now();
    if (inst.exports._start) inst.exports._start();
    else if (inst.exports.main) inst.exports.main();
    const elapsed = performance.now() - start;

    times.push(elapsed);
    lastResult = parseResult(output);
  }

  return { times, result: lastResult, error: null };
}

// ============================================================================
// C RUNNER
// ============================================================================

function compileC(cFile, N) {
  if (!cFile) return { error: 'No C file' };
  mkdirSync(PATHS.C_BUILD_DIR, { recursive: true });
  const source = injectNC(readFileSync(cFile, 'utf-8'), N);
  const tmpCPath = resolve(PATHS.C_BUILD_DIR, basename(cFile));
  writeFileSync(tmpCPath, source);
  const exePath = resolve(PATHS.C_BUILD_DIR, `${basename(cFile, '.c')}-n${N}.exe`);

  try {
    execSync(`"${CLANG}" -O3 -march=native "${tmpCPath}" -lm -o "${exePath}" 2>&1`, {
      encoding: 'utf-8', timeout: 30000,
    });
  } catch (e) {
    return { error: `Build: ${(e.stdout || e.stderr || e.message).substring(0, 200)}` };
  }
  return { exePath };
}

function execNative(exePath, env) {
  try {
    const stdout = execSync(`"${exePath}"`, { encoding: 'utf-8', timeout: 120000, env: { ...process.env, ...env } });
    const output = stdout.trim().split('\n').map(l => l.trim()).filter(Boolean);
    return { elapsed: parseSelfTime(output) ?? 0, output, error: null };
  } catch (err) {
    return { elapsed: 0, output: [], error: err.message?.substring(0, 200) };
  }
}

function runC(cFile, N, config) {
  const build = compileC(cFile, N);
  if (build.error) return { error: build.error };

  const times = [];
  let lastResult = null;
  for (let i = 0; i < config.runs; i++) {
    const r = execNative(build.exePath);
    if (r.error) return { error: r.error };
    times.push(r.elapsed);
    lastResult = parseResult(r.output);
  }
  return { times, result: lastResult, error: null };
}

// ============================================================================
// LLVM RUNNER (requires Stone compiler)
// ============================================================================

function runLLVM(stnFile, N, config) {
  if (!stoneAvailable) return { error: 'Stone compiler not installed (npm i stone-lang)' };

  const source = injectN(readFileSync(stnFile, 'utf-8'), N);
  let compiled;
  try {
    compiled = compileToLLVM(source, { sourceFile: stnFile });
  } catch (e) {
    return { error: `Compile: ${e.message}` };
  }

  const llvmSource = compiled.output?.source || compiled.source;
  if (!llvmSource) return { error: 'No LLVM IR output' };

  mkdirSync(PATHS.LLVM_BUILD_DIR, { recursive: true });
  const benchName = basename(stnFile, '.stn');
  const llPath = resolve(PATHS.LLVM_BUILD_DIR, `${benchName}-n${N}.ll`);
  const exePath = resolve(PATHS.LLVM_BUILD_DIR, `${benchName}-n${N}.exe`);
  writeFileSync(llPath, llvmSource);

  try {
    execSync(`"${CLANG}" -O3 -march=native "${llPath}" -lm -o "${exePath}" 2>&1`, {
      encoding: 'utf-8', timeout: 30000,
    });
  } catch (e) {
    return { error: `Build: ${(e.stdout || e.stderr || e.message).substring(0, 200)}` };
  }

  const times = [];
  let lastResult = null;
  for (let i = 0; i < config.runs; i++) {
    const r = execNative(exePath, { STONE_TIMER: '1' });
    if (r.error) return { error: r.error };
    times.push(r.elapsed);
    lastResult = parseResult(r.output);
  }
  return { times, result: lastResult, error: null };
}

// ============================================================================
// EXTERNAL LANGUAGE RUNNERS — source injection via temp files
// ============================================================================

function writeTempSource(source, outDir, filename) {
  mkdirSync(outDir, { recursive: true });
  const tmpPath = resolve(outDir, filename);
  writeFileSync(tmpPath, source);
  return tmpPath;
}

function runPython(pyFile, N, config) {
  if (!pyFile) return { error: 'No Python file' };
  const source = injectN(readFileSync(pyFile, 'utf-8'), N);
  const tmpPath = writeTempSource(source, PATHS.PY_BUILD_DIR, basename(pyFile));

  const times = [];
  let lastResult = null;
  for (let i = 0; i < config.runs; i++) {
    try {
      const stdout = execSync(`python "${tmpPath}"`, { encoding: 'utf-8', timeout: 120000 });
      const output = stdout.trim().split('\n').map(l => l.trim()).filter(Boolean);
      const selfTime = parseSelfTime(output);
      if (selfTime == null) return { error: 'No __time_ms in output' };
      times.push(selfTime);
      lastResult = parseResult(output);
    } catch (err) {
      return { error: err.message?.substring(0, 200) };
    }
  }
  return { times, result: lastResult, error: null };
}

function runJulia(jlFile, N, config) {
  if (!jlFile) return { error: 'No Julia file' };
  const source = injectN(readFileSync(jlFile, 'utf-8'), N);
  const tmpPath = writeTempSource(source, PATHS.JL_BUILD_DIR, basename(jlFile));

  const times = [];
  let lastResult = null;
  for (let i = 0; i < config.runs; i++) {
    try {
      const stdout = execSync(`julia "${tmpPath}"`, { encoding: 'utf-8', timeout: 120000 });
      const output = stdout.trim().split('\n').map(l => l.trim()).filter(Boolean);
      const selfTime = parseSelfTime(output);
      if (selfTime == null) return { error: 'No __time_ms in output' };
      times.push(selfTime);
      lastResult = parseResult(output);
    } catch (err) {
      return { error: err.message?.substring(0, 200) };
    }
  }
  return { times, result: lastResult, error: null };
}


function runJS(jsFile, N, config) {
  if (!jsFile) return { error: 'No JS file' };
  const source = injectNJS(readFileSync(jsFile, 'utf-8'), N);
  const tmpPath = writeTempSource(source, PATHS.JS_BUILD_DIR, basename(jsFile));

  const times = [];
  let lastResult = null;
  for (let i = 0; i < config.runs; i++) {
    try {
      const stdout = execSync(`node "${tmpPath}"`, { encoding: 'utf-8', timeout: 120000 });
      const output = stdout.trim().split('\n').map(l => l.trim()).filter(Boolean);
      const selfTime = parseSelfTime(output);
      if (selfTime == null) return { error: 'No __time_ms in output' };
      times.push(selfTime);
      lastResult = parseResult(output);
    } catch (err) {
      return { error: err.message?.substring(0, 200) };
    }
  }
  return { times, result: lastResult, error: null };
}

/**
 * Run all MATLAB benchmarks using N from BENCHMARK_REGISTRY.
 */
function runMatlabBatchedFromRegistry(benchmarks, runs) {
  const mFiles = benchmarks.filter(b => b.mFile).map(b => ({ name: b.name, mFile: b.mFile }));
  if (!mFiles.length) return new Map();

  mkdirSync(PATHS.M_BUILD_DIR, { recursive: true });
  for (const { name, mFile } of mFiles) {
    const reg = BENCHMARK_REGISTRY[name];
    const N = reg?.langParams?.matlab?.N ?? reg?.params?.N;
    let source = readFileSync(mFile, 'utf-8');
    if (N) source = injectNM(source, N);
    writeFileSync(resolve(PATHS.M_BUILD_DIR, basename(mFile)), source);
  }

  const mBuildDir = PATHS.M_BUILD_DIR.replace(/\\/g, '/');
  const cmds = [];
  for (let run = 0; run < runs; run++) {
    for (const { name, mFile } of mFiles) {
      const scriptName = basename(mFile, '.m');
      cmds.push(`disp('__BENCH_START__ ${name} ${run}')`);
      cmds.push(`try; cd('${mBuildDir}'); ${scriptName}; catch e; disp(['__BENCH_ERROR__ ' e.message]); end`);
      cmds.push(`disp('__BENCH_END__')`);
    }
  }

  const tmpScript = join(tmpdir(), 'stone_bench_batch.m');
  writeFileSync(tmpScript, cmds.join(';\n') + ';\n');

  let stdout;
  try {
    stdout = execSync(`matlab -batch "run('${tmpScript.replace(/\\/g, '/')}')"`, {
      encoding: 'utf-8', timeout: 1800000,
    });
  } catch (err) {
    try { unlinkSync(tmpScript); } catch {}
    const result = new Map();
    for (const { name } of mFiles) {
      result.set(name, Array.from({ length: runs }, () => ({
        elapsed: 0, output: [], error: err.message?.substring(0, 200),
      })));
    }
    return result;
  }
  try { unlinkSync(tmpScript); } catch {}

  const allLines = stdout.split('\n').map(l => l.trim());
  const result = new Map();
  let currentName = null;
  let currentOutput = [];

  for (const line of allLines) {
    const startMatch = line.match(/^__BENCH_START__\s+(\S+)\s+(\d+)$/);
    if (startMatch) { currentName = startMatch[1]; currentOutput = []; continue; }
    if (line === '__BENCH_END__' && currentName !== null) {
      if (!result.has(currentName)) result.set(currentName, []);
      const errorLine = currentOutput.find(l => l.startsWith('__BENCH_ERROR__'));
      if (errorLine) {
        result.get(currentName).push({ elapsed: 0, output: currentOutput, error: errorLine.replace('__BENCH_ERROR__ ', '') });
      } else {
        result.get(currentName).push({ elapsed: parseSelfTime(currentOutput) ?? 0, output: currentOutput, error: null });
      }
      currentName = null; continue;
    }
    if (currentName !== null && line) currentOutput.push(line);
  }

  return result;
}

function matlabResultToBackend(mlRuns) {
  if (!mlRuns || !mlRuns.length) return { error: 'Not available' };
  const times = [];
  let lastResult = null;
  for (const r of mlRuns) {
    if (r.error) return { error: r.error };
    times.push(r.elapsed);
    lastResult = parseResult(r.output);
  }
  return { times, result: lastResult, error: null };
}

// ============================================================================
// COMPLEXITY ANALYSIS
// ============================================================================

function expectedRatio(complexity, N1, N2) {
  const r = N2 / N1;
  switch (complexity) {
    case 'O(1)':              return 1;
    case 'O(n)':              return r;
    case 'O(n^2)':            return r * r;
    case 'O(n^3)':            return r * r * r;
    case 'O(n*log(n))':       return (N2 * Math.log2(N2)) / (N1 * Math.log2(N1));
    case 'O(n*log(log(n)))':  return (N2 * Math.log2(Math.log2(N2))) / (N1 * Math.log2(Math.log2(N1)));
    case 'O(2^n)':            return Math.pow(2, N2 - N1);
    default:                  return r;
  }
}

function inferExponent(timeRatio, N1, N2) {
  if (timeRatio <= 0 || N1 <= 0 || N2 <= 0 || N1 === N2) return NaN;
  const scaleRatio = N2 / N1;
  return Math.log(timeRatio) / Math.log(scaleRatio);
}

function exponentToComplexity(k) {
  if (isNaN(k)) return '?';
  if (k < 0.15) return 'O(1)';
  if (k < 0.75) return `O(n^${k.toFixed(2)})`;
  if (k < 1.25) return 'O(n)';
  if (k < 1.75) return `O(n^${k.toFixed(1)})`;
  if (k < 2.25) return 'O(n^2)';
  if (k < 2.75) return `O(n^${k.toFixed(1)})`;
  if (k < 3.25) return 'O(n^3)';
  return `O(n^${k.toFixed(1)})`;
}

// ============================================================================
// PRINTING
// ============================================================================

function printHeader(config) {
  const machine = getMachineInfo();
  const w = 90;
  console.log();
  console.log(`${BOLD}${'='.repeat(w)}${RST}`);
  console.log(`${BOLD}  STONE BENCHMARK SUITE v3.1 — Multi-Language Dual-Scale Analysis${RST}`);
  console.log(`${DIM}  Node: ${machine.nodeVersion} | ${machine.os} | ${machine.arch} | ${new Date().toISOString().slice(0, 10)}${RST}`);
  console.log(`${BOLD}${'-'.repeat(w)}${RST}`);
  console.log(`${DIM}  Methodology:${RST}`);
  console.log(`${DIM}    Warmup: ${config.warmup} runs (discarded)${RST}`);
  console.log(`${DIM}    Measurement: ${config.runs} runs per backend per scale${RST}`);
  console.log(`${DIM}    Statistics: median (IQR outlier removal)${RST}`);
  if (config.activeBackends.includes('wasm'))   console.log(`${DIM}    WASM:   execute only (compile excluded, V8 JIT warmed)${RST}`);
  if (config.activeBackends.includes('llvm'))   console.log(`${DIM}    LLVM:   native binary (self-timed, clang -O3 -march=native)${RST}`);
  if (config.activeBackends.includes('c'))      console.log(`${DIM}    C:      native binary (self-timed, clang -O3 -march=native)${RST}`);
  if (config.activeBackends.includes('js'))     console.log(`${DIM}    JS:     self-timed (performance.now, Node.js ${process.version})${RST}`);
  if (config.activeBackends.includes('julia'))  console.log(`${DIM}    Julia:  self-timed (@elapsed, JIT warmup call excluded)${RST}`);
  if (config.activeBackends.includes('python')) console.log(`${DIM}    Python: self-timed (time.perf_counter, startup excluded)${RST}`);
  if (config.activeBackends.includes('matlab')) console.log(`${DIM}    MATLAB: self-timed (tic/toc, single-session batch)${RST}`);
  if (!stoneAvailable && (config.activeBackends.includes('wasm') || config.activeBackends.includes('llvm'))) {
    console.log(`${YELLOW}    Note: Stone compiler not found — WASM/LLVM backends will be skipped${RST}`);
  }
  if (!config.singleScale) {
    console.log(`${DIM}    Complexity: run at N1 and N2, compare growth ratio vs expected O(f(n))${RST}`);
  }
  if (config.skipLangs.size) {
    console.log(`${DIM}    Skipped: ${[...config.skipLangs].join(', ')}${RST}`);
  }
  console.log(`${BOLD}${'='.repeat(w)}${RST}`);
  console.log();
}

// ============================================================================
// MAIN
// ============================================================================

async function main() {
  const args = process.argv.slice(2);

  const config = {
    runs: 10,
    warmup: 3,
    jsonMode: false,
    saveName: null,
    categoryFilter: null,
    tagFilter: null,
    listMode: false,
    singleScale: false,
    skipLangs: new Set(),
    markdownMode: false,
    compareFile: null,
    benchmarkNames: [],
    activeBackends: [],
  };

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--runs' && args[i + 1]) { config.runs = parseInt(args[++i], 10) || 10; }
    else if (args[i] === '--warmup' && args[i + 1]) { config.warmup = parseInt(args[++i], 10) || 3; }
    else if (args[i] === '--json') { config.jsonMode = true; }
    else if (args[i] === '--save' && args[i + 1]) { config.saveName = args[++i]; }
    else if (args[i] === '--category' && args[i + 1]) { config.categoryFilter = args[++i]; }
    else if (args[i] === '--tag' && args[i + 1]) { config.tagFilter = args[++i]; }
    else if (args[i] === '--list') { config.listMode = true; }
    else if (args[i] === '--single-scale') { config.singleScale = true; }
    else if (args[i] === '--markdown') { config.markdownMode = true; }
    else if (args[i] === '--compare' && args[i + 1]) { config.compareFile = args[++i]; }
    else if (args[i] === '--skip' && args[i + 1]) {
      for (const l of args[++i].split(',')) config.skipLangs.add(l.trim().toLowerCase());
    }
    else if (!args[i].startsWith('--')) { config.benchmarkNames.push(args[i]); }
  }

  // Determine active backends
  config.activeBackends = ALL_BACKENDS.filter(b => !config.skipLangs.has(b));

  const allBenchmarks = discoverBenchmarks();

  if (config.listMode) {
    console.log(`${BOLD}Available benchmarks (${allBenchmarks.length}):${RST}\n`);
    for (const b of allBenchmarks) {
      const reg = BENCHMARK_REGISTRY[b.name] || {};
      const tags = reg.tags?.length ? DIM + ' [' + reg.tags.join(', ') + ']' + RST : '';
      const n1 = reg.params?.N ?? '?';
      const n2 = reg.params?.N2 ?? '?';
      const cx = reg.complexity || '?';
      const langs = [];
      if (b.cFile) langs.push('C');
      if (b.jsFile) langs.push('JS');
      if (b.pyFile) langs.push('Py');
      if (b.jlFile) langs.push('Jl');
      if (b.mFile) langs.push('M');
      const langStr = langs.length ? GREEN + ' + ' + langs.join('/') + RST : '';
      console.log(`  ${b.name.padEnd(24)} ${YELLOW}N1=${n1}, N2=${n2}${RST}  ${CYAN}${cx}${RST}${langStr}${tags}`);
    }
    return;
  }

  let benchmarks = config.benchmarkNames.length
    ? allBenchmarks.filter(b => config.benchmarkNames.includes(b.name))
    : allBenchmarks;

  if (config.categoryFilter) {
    const names = filterByCategory(benchmarks.map(b => b.name), config.categoryFilter);
    benchmarks = benchmarks.filter(b => names.includes(b.name));
  }
  if (config.tagFilter) {
    const names = filterByTag(benchmarks.map(b => b.name), config.tagFilter);
    benchmarks = benchmarks.filter(b => names.includes(b.name));
  }

  if (!benchmarks.length) {
    console.error('No matching benchmarks found.');
    process.exit(1);
  }

  if (!config.jsonMode) printHeader(config);

  const backends = config.activeBackends;
  const stoneBackends = ['wasm', 'llvm', 'c'];
  const nonMatlabExternal = ['js', 'julia', 'python'];
  const suiteStartTime = performance.now();
  const results = [];

  // ---- Phase 1: Stone backends + JS/Julia/Python (per-benchmark) ----
  for (const bench of benchmarks) {
   try {
    const reg = BENCHMARK_REGISTRY[bench.name] || {};
    const N1 = reg.params?.N;
    const N2 = reg.params?.N2;
    const complexity = reg.complexity || 'O(n)';

    if (!config.jsonMode) {
      const tags = reg.tags?.join(', ') || '';
      const scaleStr = config.singleScale
        ? `${YELLOW}N=${N1}${RST}`
        : `${YELLOW}N1=${N1}, N2=${N2}${RST}`;
      const langs = [];
      if (bench.cFile) langs.push('C');
      if (bench.jsFile && backends.includes('js')) langs.push('JS');
      if (bench.pyFile && backends.includes('python')) langs.push('Py');
      if (bench.jlFile && backends.includes('julia')) langs.push('Jl');
      if (bench.mFile && backends.includes('matlab')) langs.push('M');
      const langStr = langs.length ? GREEN + ' [' + langs.join(', ') + ']' + RST : '';
      console.log(`${BOLD}${CYAN}[${bench.name}]${RST} ${scaleStr} ${DIM}${reg.category || ''} | ${tags} | ${complexity}${RST}${langStr}`);
    }

    const entry = {
      name: bench.name,
      category: reg.category || 'unknown',
      tags: reg.tags || [],
      complexity,
      N1, N2,
      backends: {},
    };

    // ---- Stone backends (WASM, LLVM, C) — support dual-scale ----
    for (const backend of stoneBackends) {
      if (!backends.includes(backend)) continue;
      if (backend === 'c' && !bench.cFile) continue;

      let r1;
      if (backend === 'wasm') r1 = await runWASM(bench.stnFile, N1, config);
      else if (backend === 'llvm') r1 = runLLVM(bench.stnFile, N1, config);
      else r1 = runC(bench.cFile, N1, config);

      if (r1.error) {
        entry.backends[backend] = { error: r1.error };
        if (!config.jsonMode) console.log(`  ${RED}${backend.toUpperCase().padEnd(8)}FAIL: ${r1.error}${RST}`);
        continue;
      }

      const stats1 = summary(r1.times);

      let stats2 = null;
      let r2 = null;
      if (!config.singleScale && N2) {
        if (backend === 'wasm') r2 = await runWASM(bench.stnFile, N2, config);
        else if (backend === 'llvm') r2 = runLLVM(bench.stnFile, N2, config);
        else r2 = runC(bench.cFile, N2, config);

        if (r2 && !r2.error) stats2 = summary(r2.times);
      }

      let growth = null;
      if (stats2 && stats1.median > 0) {
        const observed = stats2.median / stats1.median;
        const expected = expectedRatio(complexity, N1, N2);
        const exponent = inferExponent(observed, N1, N2);
        const inferred = exponentToComplexity(exponent);
        const ratio = observed / expected;
        growth = { observed, expected, exponent, inferred, ratio };
      }

      entry.backends[backend] = {
        n1: { stats: stats1, result: r1.result },
        n2: stats2 ? { stats: stats2, result: r2?.result } : null,
        growth,
      };

      if (!config.jsonMode) {
        const label = backend.toUpperCase();
        if (config.singleScale || !stats2 || !growth) {
          const suffix = (!config.singleScale && !stats2) ? ' (N2 failed or skipped)' : '';
          console.log(`  ${label.padEnd(8)} ${fmtMs(stats1.median)} ${DIM}+/- ${fmtMs(stats1.stddev)} (CV ${stats1.cv.toFixed(1)}%, n=${stats1.n})${suffix}${RST}`);
        } else {
          const obsStr = growth.observed.toFixed(2) + 'x';
          const expStr = growth.expected.toFixed(2) + 'x';
          const ratioColor = growth.ratio > 1.5 ? RED : growth.ratio < 0.8 ? GREEN : '';
          const infStr = growth.inferred;
          console.log(`  ${label.padEnd(8)} N1: ${fmtMs(stats1.median).padEnd(10)} N2: ${fmtMs(stats2.median).padEnd(10)} growth: ${ratioColor}${obsStr.padEnd(8)}${RST} ${DIM}expected ${expStr} (${complexity}), observed ${infStr}${RST}`);
        }
      }
    }

    // ---- JS + Julia + Python — N1 only (with per-language override) ----
    for (const backend of nonMatlabExternal) {
      if (!backends.includes(backend)) continue;

      const langN = reg.langParams?.[backend]?.N ?? N1;
      let r1;
      if (backend === 'js' && bench.jsFile)          r1 = runJS(bench.jsFile, langN, config);
      else if (backend === 'python' && bench.pyFile)  r1 = runPython(bench.pyFile, langN, config);
      else if (backend === 'julia' && bench.jlFile)   r1 = runJulia(bench.jlFile, langN, config);
      else continue;

      if (!r1 || r1.error) {
        entry.backends[backend] = { error: r1?.error || 'Not available' };
        if (!config.jsonMode) console.log(`  ${RED}${backend.toUpperCase().padEnd(8)}FAIL: ${r1?.error || 'Not available'}${RST}`);
        continue;
      }

      const stats1 = summary(r1.times);
      const langNNote = langN !== N1 ? ` (N=${langN})` : '';
      entry.backends[backend] = {
        n1: { stats: stats1, result: r1.result, N: langN },
        n2: null,
        growth: null,
      };

      if (!config.jsonMode) {
        const label = backend.toUpperCase();
        console.log(`  ${label.padEnd(8)} ${fmtMs(stats1.median)} ${DIM}+/- ${fmtMs(stats1.stddev)} (CV ${stats1.cv.toFixed(1)}%, n=${stats1.n})${langNNote}${RST}`);
      }
    }

    results.push(entry);
    if (!config.jsonMode) console.log();
   } catch (benchErr) {
    if (!config.jsonMode) console.log(`  ${RED}CRASH: ${benchErr.message?.substring(0, 100)}${RST}\n`);
   }
  }

  // ---- Phase 2: MATLAB batched (single session, all benchmarks at once) ----
  if (backends.includes('matlab') && benchmarks.some(b => b.mFile)) {
    if (!config.jsonMode) console.log(`${BOLD}${CYAN}[MATLAB]${RST} ${DIM}Running all benchmarks in single session...${RST}`);
    const matlabResults = runMatlabBatchedFromRegistry(benchmarks, config.runs);

    for (const entry of results) {
      const bench = benchmarks.find(b => b.name === entry.name);
      if (!bench?.mFile) continue;

      const r1 = matlabResultToBackend(matlabResults.get(entry.name));
      if (!r1 || r1.error) {
        entry.backends.matlab = { error: r1?.error || 'Not available' };
        if (!config.jsonMode) console.log(`  ${RED}${'MATLAB'.padEnd(8)}[${entry.name}] FAIL: ${r1?.error || 'Not available'}${RST}`);
        continue;
      }

      const stats1 = summary(r1.times);
      entry.backends.matlab = {
        n1: { stats: stats1, result: r1.result },
        n2: null,
        growth: null,
      };

      if (!config.jsonMode) {
        console.log(`  ${'MATLAB'.padEnd(8)} [${entry.name}] ${fmtMs(stats1.median)} ${DIM}+/- ${fmtMs(stats1.stddev)} (CV ${stats1.cv.toFixed(1)}%, n=${stats1.n})${RST}`);
      }
    }
    if (!config.jsonMode) console.log();
  }

  const suiteElapsedMs = performance.now() - suiteStartTime;

  // ---- Summary Tables ----
  if (!config.jsonMode) {
    const w = 130;
    console.log(`${BOLD}${'='.repeat(w)}${RST}`);
    console.log(`${BOLD}  RESULTS (median of ${config.runs} runs, ${config.warmup} warmup)${RST}`);
    console.log(`${BOLD}${'='.repeat(w)}${RST}`);
    console.log();

    // --- Correctness ---
    console.log(`${BOLD}Correctness${RST}`);
    const corHdr = ['Benchmark'.padEnd(24), ...backends.map(b => b.toUpperCase().padEnd(16))];
    console.log('  ' + corHdr.join(''));
    console.log('  ' + '-'.repeat(corHdr.join('').length));
    for (const r of results) {
      const cols = [r.name.padEnd(24)];
      for (const b of backends) {
        const be = r.backends[b];
        if (!be) { cols.push(DIM + '-'.padEnd(16) + RST); continue; }
        if (be.error) { cols.push(RED + 'ERR'.padEnd(16) + RST); continue; }
        const val = be.n1?.result || 'N/A';
        cols.push(val.substring(0, 14).padEnd(16));
      }
      console.log('  ' + cols.join(''));
    }
    console.log();

    // --- Timing (N1) ---
    console.log(`${BOLD}Timing at N1 (median)${RST}`);
    const timHdr = ['Benchmark'.padEnd(24), ...backends.map(b => b.toUpperCase().padEnd(14)), 'LLVM/C'.padEnd(16)];
    console.log('  ' + timHdr.join(''));
    console.log('  ' + '-'.repeat(timHdr.join('').length));

    const totals = {};
    for (const b of backends) totals[b] = 0;

    for (const r of results) {
      const cols = [r.name.padEnd(24)];
      for (const b of backends) {
        const be = r.backends[b];
        if (!be || be.error) { cols.push((be?.error ? RED + 'ERR' + RST : DIM + '-' + RST).padEnd(14)); continue; }
        const med = be.n1.stats.median;
        cols.push(fmtMs(med).padEnd(14));
        totals[b] += med;
      }
      const llvm = r.backends.llvm?.n1?.stats?.median;
      const c = r.backends.c?.n1?.stats?.median;
      if (llvm && c && !r.backends.llvm?.error && !r.backends.c?.error) {
        const ratio = llvm / c;
        const color = ratio < 1.2 ? GREEN : ratio > 2.0 ? RED : YELLOW;
        cols.push(ratio <= 1
          ? `${color}${(1 / ratio).toFixed(1)}x faster${RST}`
          : `${color}${ratio.toFixed(1)}x slower${RST}`);
      } else {
        cols.push(DIM + '-' + RST);
      }
      console.log('  ' + cols.join(''));
    }
    console.log('  ' + '-'.repeat(timHdr.join('').length));
    const totalCols = [BOLD + 'TOTAL'.padEnd(24) + RST];
    for (const b of backends) totalCols.push(BOLD + fmtMs(totals[b]).padEnd(14) + RST);
    const llvmC = totals.c && totals.llvm
      ? (totals.llvm / totals.c <= 1
        ? `${(totals.c / totals.llvm).toFixed(1)}x faster`
        : `${(totals.llvm / totals.c).toFixed(1)}x slower`)
      : '-';
    totalCols.push(llvmC);
    console.log('  ' + totalCols.join(''));
    console.log();

    // --- Complexity Analysis (Stone backends only) ---
    if (!config.singleScale) {
      const cxBackends = stoneBackends.filter(b => backends.includes(b));
      console.log(`${BOLD}Complexity Analysis (N1 -> N2 growth)${RST}`);
      const cxHdr = ['Benchmark'.padEnd(24), 'Expected'.padEnd(16), ...cxBackends.map(b => b.toUpperCase().padEnd(20))];
      console.log('  ' + cxHdr.join(''));
      console.log('  ' + '-'.repeat(cxHdr.join('').length));

      for (const r of results) {
        const cols = [r.name.padEnd(24)];
        const exp = expectedRatio(r.complexity, r.N1, r.N2);
        cols.push(`${r.complexity} (${exp.toFixed(2)}x)`.padEnd(16));

        for (const b of cxBackends) {
          const be = r.backends[b];
          if (!be || be.error || !be.growth) {
            cols.push((DIM + '-' + RST).padEnd(20));
            continue;
          }
          const g = be.growth;
          const obsStr = `${g.observed.toFixed(2)}x`;
          const infStr = g.inferred;
          const deviation = g.ratio;
          let color = '';
          let status = '';
          if (deviation > 2.0) { color = RED; status = ' !!'; }
          else if (deviation > 1.5) { color = YELLOW; status = ' !'; }
          else if (deviation < 0.7) { color = GREEN; status = ''; }
          cols.push(`${color}${obsStr} ${infStr}${status}${RST}`.padEnd(20));
        }
        console.log('  ' + cols.join(''));
      }
      console.log();
      console.log(`${DIM}  Legend: !! = observed growth >2x expected (possible algorithmic regression)${RST}`);
      console.log(`${DIM}          !  = observed growth >1.5x expected (minor concern)${RST}`);
      console.log();
    }

    console.log(`${DIM}Suite completed in ${fmtMs(suiteElapsedMs)}${RST}`);
  }

  // --- Save results ---
  const jsonData = {
    version: 3.1,
    timestamp: new Date().toISOString(),
    machine: getMachineInfo(),
    config: {
      warmupRuns: config.warmup,
      measurementRuns: config.runs,
      singleScale: config.singleScale,
      backends: [...backends],
    },
    benchmarks: results,
    suiteElapsedMs: Math.round(suiteElapsedMs),
  };

  mkdirSync(PATHS.RESULTS_DIR, { recursive: true });
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const tsPath = join(PATHS.RESULTS_DIR, `${ts}.json`);
  writeFileSync(tsPath, JSON.stringify(jsonData, null, 2));
  writeFileSync(join(PATHS.RESULTS_DIR, 'latest.json'), JSON.stringify(jsonData, null, 2));
  if (config.saveName) {
    writeFileSync(join(PATHS.RESULTS_DIR, `${config.saveName}.json`), JSON.stringify(jsonData, null, 2));
  }

  if (!config.jsonMode) console.log(`${DIM}Results saved to ${tsPath}${RST}`);
  if (config.jsonMode) console.log(JSON.stringify(jsonData, null, 2));

  if (config.markdownMode) {
    try {
      const { generateMarkdown } = await import('./lib/report.js');
      const reportPath = generateMarkdown(jsonData);
      if (!config.jsonMode) console.log(`${DIM}Markdown report: ${reportPath}${RST}`);
    } catch {}
  }

  if (config.compareFile) {
    try {
      const { loadPreviousResults, printComparison } = await import('./lib/compare.js');
      const previous = loadPreviousResults(config.compareFile);
      if (previous) printComparison(jsonData, previous);
    } catch {}
  }
}

main().catch(err => {
  console.error('Benchmark runner failed:', err);
  process.exit(1);
});
