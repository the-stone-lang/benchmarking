#!/usr/bin/env node

/**
 * Sync benchmark parameters from config.js into all language files.
 *
 * All languages now use the same `N = <value>` pattern (with minor syntax
 * variations per language). This script reads BENCHMARK_REGISTRY[name].params.N
 * from config.js and updates the hardcoded values in .stn, .c, .py, .jl, .m.
 *
 * Usage:
 *   node lib/sync-params.js            # preview changes (dry run)
 *   node lib/sync-params.js --write    # apply changes
 */

import { readFileSync, writeFileSync, readdirSync, existsSync, statSync } from 'fs';
import { join, dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const BENCHMARKS_DIR = resolve(__dirname, '..');

// Import config (dynamic import for ESM)
const { BENCHMARK_REGISTRY } = await import('./config.js');

const dryRun = !process.argv.includes('--write');

if (dryRun) {
  console.log('DRY RUN — pass --write to apply changes\n');
}

let totalChanges = 0;

// Language-specific N declaration patterns — all match `N = <number>`
// Python N may be indented (under if __name__), so allow leading whitespace
const PATTERNS = {
  stn: /^(N\s*=\s*)\d+/m,            // N = 500000
  c:   /(int\s+N\s*=\s*)\d+/m,       // int N = 500000;
  py:  /^(\s*N\s*=\s*)\d+/m,         // N = 500000  (may be indented)
  jl:  /^(N\s*=\s*)\d+/m,            // N = 500000
  m:   /^(N\s*=\s*)\d+/m,            // N = 500000;
};

// Discover benchmark directories
for (const entry of readdirSync(BENCHMARKS_DIR)) {
  const dir = join(BENCHMARKS_DIR, entry);
  if (!statSync(dir).isDirectory()) continue;
  if (['lib', 'out', 'results', 'reports'].includes(entry)) continue;

  const reg = BENCHMARK_REGISTRY[entry];
  if (!reg?.params?.N) continue;

  const N = reg.params.N;

  // --- .stn file ---
  const stnFile = join(dir, `${entry}.stn`);
  if (existsSync(stnFile)) {
    syncFile(stnFile, PATTERNS.stn, N);
  }

  // --- .c file ---
  const cFile = join(dir, `${entry}.c`);
  if (existsSync(cFile)) {
    syncFile(cFile, PATTERNS.c, N);
  }

  // --- .py file ---
  const pyFile = join(dir, `${entry}.py`);
  if (existsSync(pyFile)) {
    syncFile(pyFile, PATTERNS.py, N);
  }

  // --- .jl file ---
  const jlFile = join(dir, `${entry}.jl`);
  if (existsSync(jlFile)) {
    syncFile(jlFile, PATTERNS.jl, N);
  }

  // --- .m file ---
  const mName = entry.replace(/-/g, '_');
  const mFile = join(dir, `${mName}.m`);
  if (existsSync(mFile)) {
    syncFile(mFile, PATTERNS.m, N);
  }
}

if (dryRun) {
  console.log(`\n${totalChanges} change(s) would be made. Pass --write to apply.`);
} else {
  console.log(`\n${totalChanges} file(s) updated.`);
}

function syncFile(filePath, pattern, expectedN) {
  const content = readFileSync(filePath, 'utf-8');
  const match = content.match(pattern);

  if (!match) {
    const relPath = filePath.replace(BENCHMARKS_DIR + '\\', '').replace(BENCHMARKS_DIR + '/', '');
    console.log(`  SKIP  ${relPath} — no matching pattern found`);
    return;
  }

  // Extract current value
  const currentMatch = match[0].match(/\d+$/);
  const currentN = currentMatch ? parseInt(currentMatch[0], 10) : null;

  if (currentN === expectedN) return; // Already in sync

  const relPath = filePath.replace(BENCHMARKS_DIR + '\\', '').replace(BENCHMARKS_DIR + '/', '');
  const replacement = `$1${expectedN}`;
  const newContent = content.replace(pattern, replacement);

  if (dryRun) {
    console.log(`  CHANGE ${relPath}: N=${currentN} → N=${expectedN}`);
  } else {
    writeFileSync(filePath, newContent);
    console.log(`  UPDATE ${relPath}: N=${currentN} → N=${expectedN}`);
  }
  totalChanges++;
}
