/**
 * Historical benchmark comparison.
 * Loads a previous JSON result file and computes per-benchmark deltas.
 */

import { readFileSync, existsSync } from 'fs';

const useColor = process.stdout.isTTY && !process.env.NO_COLOR;
const RESET  = useColor ? '\x1b[0m'  : '';
const BOLD   = useColor ? '\x1b[1m'  : '';
const DIM    = useColor ? '\x1b[2m'  : '';
const GREEN  = useColor ? '\x1b[32m' : '';
const YELLOW = useColor ? '\x1b[33m' : '';
const RED    = useColor ? '\x1b[31m' : '';

function fmtMs(ms) {
  if (ms == null || isNaN(ms)) return '-';
  if (ms < 1) return `${(ms * 1000).toFixed(0)}us`;
  if (ms < 1000) return `${ms.toFixed(1)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

/**
 * Load a previous benchmark result file.
 */
export function loadPreviousResults(filePath) {
  if (!existsSync(filePath)) {
    console.error(`Comparison file not found: ${filePath}`);
    return null;
  }
  try {
    return JSON.parse(readFileSync(filePath, 'utf-8'));
  } catch (e) {
    console.error(`Failed to parse comparison file: ${e.message}`);
    return null;
  }
}

/**
 * Compare current results against a previous run.
 * Prints a delta table showing improvements and regressions.
 *
 * @param {Object} current - Current benchmark JSON output
 * @param {Object} previous - Previous benchmark JSON output
 */
export function printComparison(current, previous) {
  if (!previous?.benchmarks?.length) {
    console.error('No previous benchmarks to compare against.');
    return;
  }

  const prevDate = previous.timestamp?.slice(0, 10) || 'unknown';
  const currDate = current.timestamp?.slice(0, 10) || 'now';

  console.log();
  console.log(`${BOLD}Comparison: ${currDate} vs ${prevDate}${RESET}`);
  console.log(`${DIM}(negative % = faster, positive % = slower)${RESET}`);
  console.log();

  const backends = ['wasm', 'llvm', 'c', 'julia', 'python'];
  const header = ['Benchmark'.padEnd(20), ...backends.map(b => b.toUpperCase().padEnd(18))];
  console.log('  ' + header.join(' '));
  console.log('  ' + '-'.repeat(header.join(' ').length));

  // Build previous lookup
  const prevByName = {};
  for (const b of previous.benchmarks) {
    prevByName[b.name] = b;
  }

  let anyChange = false;

  for (const bench of current.benchmarks) {
    const prev = prevByName[bench.name];
    if (!prev) continue;

    const cols = [bench.name.padEnd(20)];
    for (const backend of backends) {
      const currMs = bench.backends?.[backend]?.stats?.median
        ?? bench.backends?.[backend]?.medianMs;
      const prevMs = prev.backends?.[backend]?.stats?.median
        ?? prev.backends?.[backend]?.medianMs;

      if (currMs == null || prevMs == null || prevMs === 0) {
        cols.push(DIM + '-'.padEnd(18) + RESET);
        continue;
      }

      const changePct = ((currMs - prevMs) / prevMs) * 100;
      const absChange = Math.abs(changePct);
      const significant = absChange > 5;

      let color = YELLOW;
      let label = 'same';
      if (significant) {
        if (changePct < 0) {
          color = GREEN;
          label = 'FASTER';
        } else {
          color = RED;
          label = 'SLOWER';
        }
      }

      const str = `${fmtMs(prevMs)} → ${fmtMs(currMs)} ${changePct >= 0 ? '+' : ''}${changePct.toFixed(1)}%`;
      cols.push((significant ? color : DIM) + str.padEnd(18) + (significant ? ` ${label}` : '') + RESET);
      if (significant) anyChange = true;
    }

    console.log('  ' + cols.join(' '));
  }

  if (!anyChange) {
    console.log();
    console.log(`  ${DIM}No significant changes (>5%) detected.${RESET}`);
  }
  console.log();
}
