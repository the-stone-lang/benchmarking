/**
 * Benchmark suite configuration: registry, paths, categories.
 */

import { dirname, resolve, join } from 'path';
import { fileURLToPath } from 'url';
import { cpus, platform, arch, release } from 'os';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT_DIR = resolve(__dirname, '..');
const BENCHMARKS_DIR = join(ROOT_DIR, 'benchmarks');

// ============================================================================
// DIRECTORY PATHS — builds, results, and reports are kept separate
// ============================================================================

export const PATHS = {
  BENCHMARKS_DIR,
  OUT_DIR: join(ROOT_DIR, 'out'),           // build artifacts only
  C_BUILD_DIR: join(ROOT_DIR, 'out', 'c'),
  LLVM_BUILD_DIR: join(ROOT_DIR, 'out', 'llvm'),
  JS_BUILD_DIR: join(ROOT_DIR, 'out', 'js'),   // temp JS files with injected N
  PY_BUILD_DIR: join(ROOT_DIR, 'out', 'py'),   // temp Python files with injected N
  JL_BUILD_DIR: join(ROOT_DIR, 'out', 'jl'),   // temp Julia files with injected N
  M_BUILD_DIR: join(ROOT_DIR, 'out', 'm'),     // temp MATLAB files with injected N
  RESULTS_DIR: join(ROOT_DIR, 'results'),   // JSON results only
  REPORTS_DIR: join(ROOT_DIR, 'reports'),   // markdown reports only
};

// ============================================================================
// MACHINE INFO
// ============================================================================

export function getMachineInfo() {
  const cpuInfo = cpus();
  return {
    nodeVersion: process.version,
    platform: platform(),
    arch: arch(),
    cpus: cpuInfo.length > 0 ? `${cpuInfo[0].model} (${cpuInfo.length} cores)` : 'unknown',
    os: `${platform()} ${release()}`,
  };
}

// ============================================================================
// BENCHMARK REGISTRY
// ============================================================================

export const CATEGORIES = {
  arithmetic: 'Pure numeric computation',
  simulation: 'Physics / iterative simulation',
  'function-call': 'Call overhead testing',
  array: 'Array creation and manipulation',
  recursion: 'Recursive function calls',
  complex: 'Multi-feature workloads',
  'control-flow': 'Branching and loop structures',
};

/**
 * Registry of all benchmarks with metadata.
 *
 * `params.N` is the primary workload parameter shared across ALL language files.
 * The runner injects N into Stone source and passes it as argv[1] to C/Py/Jl/M.
 * To change a benchmark's workload, update ONLY this file — all languages pick it up.
 */
export const BENCHMARK_REGISTRY = {
  // --- Core benchmarks (11) ---
  'nbody': {
    category: 'simulation',
    tags: ['float', 'evolve', 'sqrt'],
    description: 'N-body gravitational simulation (4 bodies, N steps)',
    stoneOptimizations: [],
    complexity: 'O(n)',
    params: { N: 10000, N2: 20000 },
  },
  'fibonacci': {
    category: 'arithmetic',
    tags: ['evolve', 'integer', 'hot-loop'],
    description: 'Iterative Fibonacci addition throughput',
    stoneOptimizations: ['loop-reduction'],
    complexity: 'O(n)',
    params: { N: 10000000, N2: 20000000 },
  },
  'function-calls': {
    category: 'function-call',
    tags: ['function-call', 'nested'],
    description: 'Nested function call overhead',
    stoneOptimizations: [],
    complexity: 'O(n)',
    params: { N: 100000000, N2: 200000000 },
  },
  'sum-of-squares': {
    category: 'arithmetic',
    tags: ['evolve', 'hot-loop', 'integer'],
    description: 'Simple hot loop throughput',
    stoneOptimizations: ['loop-reduction'],
    complexity: 'O(n)',
    params: { N: 10000000, N2: 20000000 },
  },
  'harmonic': {
    category: 'arithmetic',
    tags: ['float', 'evolve', 'division'],
    description: 'Harmonic series (FP division throughput)',
    stoneOptimizations: [],
    complexity: 'O(n)',
    params: { N: 100000000, N2: 200000000 },
  },
  'mandelbrot': {
    category: 'complex',
    tags: ['float', 'nested-evolve', 'conditional'],
    description: 'Mandelbrot set (NxN grid, 100 max iterations)',
    stoneOptimizations: [],
    complexity: 'O(n^2)',
    params: { N: 2000, N2: 3000 },
  },
  'spectral-norm': {
    category: 'complex',
    tags: ['float', 'nested-evolve', 'sqrt'],
    description: 'Eigenvalue computation (NxN, 10 iterations)',
    stoneOptimizations: [],
    complexity: 'O(n^2)',
    params: { N: 1000, N2: 1500 },
  },
  'sieve': {
    category: 'control-flow',
    tags: ['evolve', 'conditional', 'modulo'],
    description: 'Prime sieve algorithm',
    stoneOptimizations: [],
    complexity: 'O(n*log(log(n)))',
    params: { N: 1000000, N2: 2000000 },
  },
  'integer-calls': {
    category: 'function-call',
    tags: ['function-call', 'integer'],
    description: 'Integer function call overhead',
    stoneOptimizations: ['integer-promotion'],
    complexity: 'O(n)',
    params: { N: 10000000, N2: 20000000 },
  },
  'matrix-multiply': {
    category: 'array',
    tags: ['nested-evolve', 'array', 'accumulation'],
    description: 'Dense NxN matrix multiplication',
    stoneOptimizations: ['blas-inline'],
    complexity: 'O(n^3)',
    params: { N: 200, N2: 280 },
  },
  'collatz-sweep': {
    category: 'simulation',
    tags: ['evolve', 'conditional', 'integer'],
    description: 'Collatz conjecture iteration sweep (1..N)',
    stoneOptimizations: [],
    complexity: 'O(n)',
    params: { N: 10000, N2: 20000 },
  },

  // --- Extended benchmarks (6) ---
  'recursive-fibonacci': {
    category: 'recursion',
    tags: ['recursion', 'function-call'],
    description: 'Recursive Fibonacci (exponential call tree)',
    stoneOptimizations: [],
    complexity: 'O(2^n)',
    params: { N: 38, N2: 40 },
  },
  'array-sum-reduce': {
    category: 'array',
    tags: ['array', 'allocation', 'evolve'],
    description: 'Array allocation + dot product traversal',
    stoneOptimizations: [],
    complexity: 'O(n)',
    params: { N: 10000000, N2: 20000000 },
  },
  'large-sort': {
    category: 'array',
    tags: ['array', 'sort', 'builtin'],
    description: 'Sort pseudo-random array (tests sort builtin)',
    stoneOptimizations: [],
    complexity: 'O(n*log(n))',
    params: { N: 1000000, N2: 2000000 },
  },
  'pi-leibniz': {
    category: 'arithmetic',
    tags: ['float', 'evolve', 'conditional'],
    description: 'Pi via Leibniz series (FP convergence)',
    stoneOptimizations: [],
    complexity: 'O(n)',
    params: { N: 100000000, N2: 200000000 },
  },
  'binary-trees': {
    category: 'array',
    tags: ['allocation', 'nested-evolve'],
    description: 'Binary tree build/traverse (allocation-heavy, CLBG-style)',
    stoneOptimizations: [],
    complexity: 'O(2^n)',
    params: { N: 18, N2: 20 },
  },
  'ray-sphere': {
    category: 'complex',
    tags: ['float', 'sqrt', 'nested-evolve', 'conditional'],
    description: 'Ray-sphere intersection (NxN grid, 5 spheres)',
    stoneOptimizations: [],
    complexity: 'O(n^2)',
    params: { N: 200, N2: 300 },
  },
};

/**
 * Get benchmarks matching a category filter.
 */
export function filterByCategory(names, category) {
  return names.filter(n => BENCHMARK_REGISTRY[n]?.category === category);
}

/**
 * Get benchmarks matching a tag filter.
 */
export function filterByTag(names, tag) {
  return names.filter(n => BENCHMARK_REGISTRY[n]?.tags?.includes(tag));
}
