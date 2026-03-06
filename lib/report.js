/**
 * Output formatting for benchmark results.
 * Supports terminal (color), JSON (stdout), and markdown (file).
 */

import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { PATHS, getMachineInfo, BENCHMARK_REGISTRY, CATEGORIES } from './config.js';

// ============================================================================
// TERMINAL COLORS — disabled when stdout is not a TTY or NO_COLOR is set
// ============================================================================

const useColor = process.stdout.isTTY && !process.env.NO_COLOR;
const RESET  = useColor ? '\x1b[0m'  : '';
const BOLD   = useColor ? '\x1b[1m'  : '';
const DIM    = useColor ? '\x1b[2m'  : '';
const GREEN  = useColor ? '\x1b[32m' : '';
const YELLOW = useColor ? '\x1b[33m' : '';
const RED    = useColor ? '\x1b[31m' : '';
const CYAN   = useColor ? '\x1b[36m' : '';

// ============================================================================
// FORMATTING HELPERS
// ============================================================================

export function fmtMs(ms) {
  if (ms == null || isNaN(ms)) return '-';
  if (ms < 0.001) return `${(ms * 1e6).toFixed(0)}ns`;
  if (ms < 1) return `${(ms * 1000).toFixed(0)}us`;
  if (ms < 1000) return `${ms.toFixed(1)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

export function fmtRatio(baseline, other) {
  if (!baseline || !other) return DIM + '-' + RESET;
  const r = baseline / other;
  const color = r > 1.2 ? GREEN : r < 0.8 ? RED : YELLOW;
  return r >= 1
    ? `${color}${r.toFixed(1)}x faster${RESET}`
    : `${color}${(1 / r).toFixed(1)}x slower${RESET}`;
}

function fmtBytes(bytes) {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

// ============================================================================
// TERMINAL OUTPUT
// ============================================================================

export function printHeader(config) {
  const machine = getMachineInfo();
  const w = 74;
  console.log();
  console.log(`${BOLD}${'='.repeat(w)}${RESET}`);
  console.log(`${BOLD}  STONE BENCHMARK SUITE v2.0${RESET}`);
  console.log(`${DIM}  Node: ${machine.nodeVersion} | ${machine.os} | ${machine.arch} | ${new Date().toISOString().slice(0, 10)}${RESET}`);
  console.log(`${BOLD}${'-'.repeat(w)}${RESET}`);
  console.log(`${DIM}  Methodology:${RESET}`);
  console.log(`${DIM}    Warmup: ${config.warmup} runs (discarded)${RESET}`);
  console.log(`${DIM}    Measurement: ${config.runs} runs per backend${RESET}`);
  console.log(`${DIM}    Statistics: median (IQR outlier removal), 95% CI${RESET}`);
  console.log(`${DIM}    WASM:   execute only (compile excluded, V8 JIT warmed)${RESET}`);
  console.log(`${DIM}    LLVM:   native binary (self-timed, clang -O3 -march=native)${RESET}`);
  console.log(`${DIM}    C:      native binary (self-timed, clang -O3 -march=native)${RESET}`);
  console.log(`${DIM}    Julia:  self-timed (@elapsed, JIT warmup call excluded)${RESET}`);
  console.log(`${DIM}    Python: self-timed (time.perf_counter, startup excluded)${RESET}`);
  console.log(`${DIM}    MATLAB: self-timed (tic/toc, startup excluded)${RESET}`);
  if (config.skipLangs?.size) {
    console.log(`${DIM}    Skip: ${[...config.skipLangs].join(', ')}${RESET}`);
  }
  console.log(`${BOLD}${'='.repeat(w)}${RESET}`);
  console.log();
}

export function printBenchmarkHeader(name) {
  const meta = BENCHMARK_REGISTRY[name];
  const cat = meta?.category || 'unknown';
  const tags = meta?.tags?.join(', ') || '';
  const paramStr = meta?.params?.N != null ? ` ${YELLOW}N=${meta.params.N}${RESET}` : '';
  console.log(`${BOLD}${CYAN}[${name}]${RESET}${paramStr} ${DIM}${cat}${tags ? ' | ' + tags : ''}${RESET}`);
}

export function printBackendResult(backend, stats, verbose, rawTimes) {
  const label = backend.padEnd(8);
  if (stats.error) {
    console.log(`  ${label}${RED}FAIL: ${stats.error}${RESET}`);
    return;
  }
  const time = fmtMs(stats.median);
  const ci = `+/- ${fmtMs(stats.stddev)}`;
  const cv = `CV ${stats.cv.toFixed(1)}%`;
  const outliers = stats.outliersRemoved > 0 ? `, ${stats.outliersRemoved} outlier${stats.outliersRemoved > 1 ? 's' : ''} removed` : '';
  console.log(`  ${label}${time} ${DIM}${ci} (${cv}, n=${stats.n}${outliers})${RESET}`);

  if (verbose && rawTimes?.length) {
    console.log(`  ${' '.repeat(8)}${DIM}runs: ${rawTimes.map(t => fmtMs(t)).join(', ')}${RESET}`);
  }
}

export function printMemory(memoryStats) {
  if (!memoryStats) return;
  const initial = fmtBytes(memoryStats.initialBytes);
  const peak = fmtBytes(memoryStats.peakBytes);
  const growth = memoryStats.peakBytes > memoryStats.initialBytes
    ? ` (+${fmtBytes(memoryStats.peakBytes - memoryStats.initialBytes)})`
    : '';
  const allocs = memoryStats.nativeAllocations;
  const jsArrays = memoryStats.jsBackedArrays;
  const jsRecords = memoryStats.jsBackedRecords;
  const strings = memoryStats.strings;
  console.log(`  ${DIM}Memory: ${initial} → ${peak}${growth} | ${allocs} native allocs, ${jsArrays} JS arrays, ${jsRecords} JS records, ${strings} strings${RESET}`);
}

export function printCompileTime(compileTime) {
  if (!compileTime) return;
  const stages = compileTime.stages || {};
  const parts = Object.entries(stages)
    .filter(([, v]) => v.median > 0.01)
    .map(([k, v]) => `${k} ${fmtMs(v.median)}`)
    .join(', ');
  const total = compileTime.total ? fmtMs(compileTime.total.median) : '-';
  console.log(`  ${DIM}Compile: ${parts} = ${total} total${RESET}`);
}

export function printSummaryTable(results, config) {
  const w = 74;
  console.log(`${BOLD}${'='.repeat(w)}${RESET}`);
  console.log(`${BOLD}  RESULTS (median of ${config.runs} runs, ${config.warmup} warmup)${RESET}`);
  console.log(`${BOLD}${'='.repeat(w)}${RESET}`);
  console.log();

  // Correctness table
  console.log(`${BOLD}Correctness${RESET}`);
  const backends = ['wasm', 'llvm', 'c', 'matlab', 'julia', 'python'];
  const hdrParts = ['Benchmark'.padEnd(20), ...backends.map(b => b.toUpperCase().padEnd(14))];
  console.log('  ' + hdrParts.join(' '));
  console.log('  ' + '-'.repeat(hdrParts.join(' ').length));
  for (const r of results) {
    const cols = [r.name.padEnd(20)];
    for (const b of backends) {
      const be = r.backends?.[b];
      if (!be) { cols.push(DIM + '-'.padEnd(14) + RESET); continue; }
      if (be.error) { cols.push(RED + 'ERR'.padEnd(14) + RESET); continue; }
      cols.push((be.result || 'N/A').substring(0, 12).padEnd(14));
    }
    console.log('  ' + cols.join(' '));
  }
  console.log();

  // Timing table
  console.log(`${BOLD}Timing (median)${RESET}`);
  const fmtT = (be) => {
    if (!be) return DIM + '-' + RESET;
    if (be.error) return RED + 'ERR' + RESET;
    return fmtMs(be.stats?.median ?? be.medianMs ?? 0);
  };
  const tHdrParts = ['Benchmark'.padEnd(20), ...backends.map(b => b.toUpperCase().padEnd(12)), 'WASM/C'.padEnd(16)];
  console.log('  ' + tHdrParts.join(' '));
  console.log('  ' + '-'.repeat(tHdrParts.join(' ').length));

  let totals = {};
  for (const b of backends) totals[b] = 0;

  for (const r of results) {
    const cols = [r.name.padEnd(20)];
    for (const b of backends) {
      const be = r.backends?.[b];
      cols.push(fmtT(be).padEnd(12));
      if (be?.stats?.median) totals[b] += be.stats.median;
    }
    // WASM vs C ratio
    const wasm = r.backends?.wasm;
    const c = r.backends?.c;
    if (wasm?.stats?.median && c?.stats?.median && !wasm.error && !c.error) {
      cols.push(fmtRatio(c.stats.median, wasm.stats.median));
    } else {
      cols.push(DIM + '-' + RESET);
    }
    console.log('  ' + cols.join(' '));
  }

  console.log('  ' + '-'.repeat(tHdrParts.join(' ').length));
  const totalCols = ['TOTAL'.padEnd(20)];
  for (const b of backends) totalCols.push(fmtMs(totals[b]).padEnd(12));
  totalCols.push(totals.c && totals.wasm ? fmtRatio(totals.c, totals.wasm) : '-');
  console.log(`  ${BOLD}${totalCols.join(' ')}${RESET}`);
  console.log();
}

// ============================================================================
// JSON OUTPUT
// ============================================================================

export function buildJsonOutput(results, config) {
  const machine = getMachineInfo();
  return {
    version: 2,
    timestamp: new Date().toISOString(),
    machine,
    config: {
      warmupRuns: config.warmup,
      measurementRuns: config.runs,
      outlierMethod: 'iqr',
      backends: [...(config.activeBackends || [])],
    },
    benchmarks: results,
  };
}

export function saveResults(jsonData, name) {
  mkdirSync(PATHS.RESULTS_DIR, { recursive: true });

  // Always save timestamped file
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const tsPath = join(PATHS.RESULTS_DIR, `${ts}.json`);
  writeFileSync(tsPath, JSON.stringify(jsonData, null, 2));

  // Save as latest.json
  const latestPath = join(PATHS.RESULTS_DIR, 'latest.json');
  writeFileSync(latestPath, JSON.stringify(jsonData, null, 2));

  // Save named copy if requested
  if (name) {
    const namedPath = join(PATHS.RESULTS_DIR, `${name}.json`);
    writeFileSync(namedPath, JSON.stringify(jsonData, null, 2));
  }

  return tsPath;
}

// ============================================================================
// MARKDOWN REPORT
// ============================================================================

export function generateMarkdown(jsonData) {
  mkdirSync(PATHS.REPORTS_DIR, { recursive: true });

  const { machine, config, benchmarks } = jsonData;
  const backends = config.backends || [];
  const lines = [];

  lines.push('# Stone Benchmark Suite Results');
  lines.push('');
  lines.push(`**Date**: ${jsonData.timestamp.slice(0, 10)} | **Node**: ${machine.nodeVersion} | **Platform**: ${machine.platform}-${machine.arch}`);
  lines.push(`**CPU**: ${machine.cpus}`);
  lines.push('');

  // Methodology
  lines.push('## Methodology');
  lines.push(`- Warmup: ${config.warmupRuns} runs (discarded)`);
  lines.push(`- Measurement: ${config.measurementRuns} runs per backend`);
  lines.push('- Statistics: median with IQR outlier removal, 95% CI');
  lines.push('- WASM: execute only (compile excluded, V8 JIT warmed)');
  lines.push('- LLVM/C: native binary, self-timed (clang -O3 -march=native)');
  lines.push('- Julia: self-timed (@elapsed, JIT warmup excluded)');
  lines.push('- Python: self-timed (time.perf_counter, startup excluded)');
  lines.push('');

  // Timing table
  lines.push('## Timing (median, milliseconds)');
  lines.push('');
  const bCols = backends.filter(b => b !== 'matlab');
  const hdr = ['Benchmark', ...bCols.map(b => b.toUpperCase()), 'WASM/C'];
  lines.push('| ' + hdr.join(' | ') + ' |');
  lines.push('|' + hdr.map(() => '---').join('|') + '|');

  for (const b of benchmarks) {
    const cols = [b.name];
    for (const be of bCols) {
      const data = b.backends?.[be];
      if (!data || data.error) { cols.push('-'); continue; }
      const med = data.stats?.median ?? 0;
      cols.push(med < 1 ? `${(med * 1000).toFixed(0)}us` : `${med.toFixed(2)}`);
    }
    const wasm = b.backends?.wasm?.stats?.median;
    const c = b.backends?.c?.stats?.median;
    if (wasm && c) {
      const ratio = c / wasm;
      cols.push(ratio >= 1 ? `${ratio.toFixed(1)}x faster` : `${(1 / ratio).toFixed(1)}x slower`);
    } else {
      cols.push('-');
    }
    lines.push('| ' + cols.join(' | ') + ' |');
  }
  lines.push('');

  // Memory table (if any benchmarks have memory data)
  const memBenchs = benchmarks.filter(b => b.backends?.wasm?.memory);
  if (memBenchs.length) {
    lines.push('## Memory (WASM)');
    lines.push('');
    lines.push('| Benchmark | Initial | Peak | Growth | Native Allocs | JS Arrays |');
    lines.push('|---|---|---|---|---|---|');
    for (const b of memBenchs) {
      const m = b.backends.wasm.memory;
      const growth = m.peakBytes > m.initialBytes ? fmtBytes(m.peakBytes - m.initialBytes) : '0';
      lines.push(`| ${b.name} | ${fmtBytes(m.initialBytes)} | ${fmtBytes(m.peakBytes)} | ${growth} | ${m.nativeAllocations} | ${m.jsBackedArrays} |`);
    }
    lines.push('');
  }

  // Compile time table (if any benchmarks have compile data)
  const compileBenchs = benchmarks.filter(b => b.compileTime);
  if (compileBenchs.length) {
    lines.push('## Compile Time (WASM backend, milliseconds)');
    lines.push('');
    const stages = ['parse', 'typeCheck', 'middleEnd', 'hir', 'optimization', 'codegen'];
    lines.push('| Benchmark | ' + stages.map(s => s).join(' | ') + ' | Total |');
    lines.push('|' + new Array(stages.length + 2).fill('---').join('|') + '|');
    for (const b of compileBenchs) {
      const ct = b.compileTime;
      const cols = [b.name];
      for (const s of stages) {
        const v = ct.stages?.[s]?.median;
        cols.push(v != null ? v.toFixed(1) : '-');
      }
      cols.push(ct.total?.median?.toFixed(1) || '-');
      lines.push('| ' + cols.join(' | ') + ' |');
    }
    lines.push('');
  }

  const content = lines.join('\n');
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const reportPath = join(PATHS.REPORTS_DIR, `report-${ts}.md`);
  writeFileSync(reportPath, content);
  return reportPath;
}

// ============================================================================
// BENCHMARK LIST
// ============================================================================

export function printBenchmarkList(benchmarks) {
  console.log(`${BOLD}Available benchmarks (${benchmarks.length}):${RESET}`);
  console.log();

  // Group by category
  const byCategory = {};
  for (const b of benchmarks) {
    const meta = BENCHMARK_REGISTRY[b.name] || {};
    const cat = meta.category || 'uncategorized';
    if (!byCategory[cat]) byCategory[cat] = [];
    byCategory[cat].push(b);
  }

  for (const [cat, benches] of Object.entries(byCategory)) {
    const desc = CATEGORIES[cat] || '';
    console.log(`  ${BOLD}${cat}${RESET} ${DIM}${desc}${RESET}`);
    for (const b of benches) {
      const meta = BENCHMARK_REGISTRY[b.name] || {};
      const tags = meta.tags?.length ? DIM + ' [' + meta.tags.join(', ') + ']' + RESET : '';
      const langs = [];
      if (b.cFile) langs.push('C');
      if (b.pyFile) langs.push('Py');
      if (b.jlFile) langs.push('Jl');
      if (b.mFile) langs.push('M');
      const langStr = langs.length ? GREEN + ' + ' + langs.join('/') + RESET : '';
      const paramStr = meta.params?.N != null ? YELLOW + ` N=${meta.params.N}` + RESET : '';
      console.log(`    ${b.name}${paramStr}${langStr}${tags}`);
    }
    console.log();
  }
}
