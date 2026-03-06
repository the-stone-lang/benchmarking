/**
 * Statistical functions for benchmark analysis.
 *
 * Provides mean, median, stddev, confidence intervals, coefficient of
 * variation, and IQR-based outlier detection.
 */

// t-distribution critical values for 95% CI (two-tailed, alpha=0.05)
const T_TABLE = {
  1: 12.706, 2: 4.303, 3: 3.182, 4: 2.776, 5: 2.571,
  6: 2.447, 7: 2.365, 8: 2.306, 9: 2.262, 10: 2.228,
  11: 2.201, 12: 2.179, 13: 2.160, 14: 2.145, 15: 2.131,
  20: 2.086, 25: 2.060, 30: 2.042, 40: 2.021, 60: 2.000,
  120: 1.980,
};

function tCritical(df) {
  if (T_TABLE[df]) return T_TABLE[df];
  // Find closest entry
  const keys = Object.keys(T_TABLE).map(Number).sort((a, b) => a - b);
  for (let i = 0; i < keys.length - 1; i++) {
    if (df >= keys[i] && df < keys[i + 1]) {
      // Linear interpolation
      const lo = keys[i], hi = keys[i + 1];
      const frac = (df - lo) / (hi - lo);
      return T_TABLE[lo] + frac * (T_TABLE[hi] - T_TABLE[lo]);
    }
  }
  return 1.96; // z-approximation for large n
}

export function mean(arr) {
  if (!arr.length) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

export function median(arr) {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 0 ? (s[mid - 1] + s[mid]) / 2 : s[mid];
}

export function percentile(arr, p) {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  const idx = (p / 100) * (s.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return s[lo];
  return s[lo] + (idx - lo) * (s[hi] - s[lo]);
}

export function stddev(arr) {
  if (arr.length < 2) return 0;
  const m = mean(arr);
  const variance = arr.reduce((sum, x) => sum + (x - m) ** 2, 0) / (arr.length - 1);
  return Math.sqrt(variance);
}

export function coefficientOfVariation(arr) {
  const m = mean(arr);
  if (m === 0) return 0;
  return (stddev(arr) / Math.abs(m)) * 100;
}

export function confidenceInterval95(arr) {
  if (arr.length < 2) return [mean(arr), mean(arr)];
  const m = mean(arr);
  const se = stddev(arr) / Math.sqrt(arr.length);
  const t = tCritical(arr.length - 1);
  return [m - t * se, m + t * se];
}

/**
 * Remove outliers using the IQR method.
 * Values below Q1 - 1.5*IQR or above Q3 + 1.5*IQR are outliers.
 */
export function iqrFilter(arr) {
  if (arr.length < 4) return { cleaned: [...arr], outlierCount: 0 };
  const q1 = percentile(arr, 25);
  const q3 = percentile(arr, 75);
  const iqr = q3 - q1;
  const lo = q1 - 1.5 * iqr;
  const hi = q3 + 1.5 * iqr;
  const cleaned = arr.filter(x => x >= lo && x <= hi);
  return { cleaned, outlierCount: arr.length - cleaned.length };
}

/**
 * Compute full statistical summary for an array of measurements.
 */
export function summary(arr) {
  if (!arr.length) {
    return { mean: 0, median: 0, stddev: 0, ci95: [0, 0], cv: 0, min: 0, max: 0, n: 0, outliersRemoved: 0 };
  }

  const { cleaned, outlierCount } = iqrFilter(arr);
  const data = cleaned.length >= 3 ? cleaned : arr; // Fall back if too many removed

  return {
    mean: mean(data),
    median: median(data),
    stddev: stddev(data),
    ci95: confidenceInterval95(data),
    cv: coefficientOfVariation(data),
    min: Math.min(...data),
    max: Math.max(...data),
    n: data.length,
    outliersRemoved: outlierCount,
  };
}
