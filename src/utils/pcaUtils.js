// ---------------------------------------------------------------------------
// pcaUtils.js
// Variance threshold, correlation filtering, and PCA via ml-pca.
// All numeric values are standardized before PCA.
// ---------------------------------------------------------------------------
import { PCA } from 'ml-pca';
import * as ss from 'simple-statistics';
import { numericValues } from './dataUtils.js';
import { correlationMatrix } from './statsUtils.js';

// Build a numeric matrix (rows x numericCols), dropping rows with any missing.
export function buildMatrix(data, columns) {
  const matrix = [];
  data.forEach((row) => {
    const values = columns.map((c) => row[c]);
    if (values.every((v) => typeof v === 'number' && !Number.isNaN(v))) {
      matrix.push(values);
    }
  });
  return matrix;
}

// Standardize each column of a matrix to mean 0 / std 1.
export function standardizeMatrix(matrix) {
  if (matrix.length === 0) return matrix;
  const nCols = matrix[0].length;
  const means = [];
  const stds = [];
  for (let j = 0; j < nCols; j += 1) {
    const col = matrix.map((r) => r[j]);
    const m = ss.mean(col);
    const s = ss.standardDeviation(col) || 1;
    means.push(m);
    stds.push(s);
  }
  const scaled = matrix.map((row) => row.map((v, j) => (v - means[j]) / stds[j]));
  return scaled;
}

// Remove numeric columns whose variance is below `threshold`.
export function varianceThreshold(data, columns, threshold = 0.0) {
  const kept = [];
  const removed = [];
  columns.forEach((col) => {
    const values = numericValues(data, col);
    const v = values.length > 1 ? ss.variance(values) : 0;
    if (v > threshold) kept.push(col);
    else removed.push(col);
  });
  return { kept, removed };
}

// Remove one of every pair of columns whose |correlation| exceeds the cutoff.
export function correlationFilter(data, columns, cutoff = 0.9) {
  const { matrix } = correlationMatrix(data, columns);
  const removed = new Set();
  for (let i = 0; i < columns.length; i += 1) {
    for (let j = i + 1; j < columns.length; j += 1) {
      if (removed.has(columns[j])) continue;
      if (Math.abs(matrix[i][j]) >= cutoff) {
        removed.add(columns[j]); // drop the later column of the pair
      }
    }
  }
  const kept = columns.filter((c) => !removed.has(c));
  return { kept, removed: [...removed] };
}

// Run PCA on the standardized numeric matrix.
// Returns variance ratios, cumulative variance, 2D projection and loadings.
export function runPCA(data, columns) {
  const matrix = buildMatrix(data, columns);
  if (matrix.length < 2 || columns.length < 2) {
    return null;
  }
  const scaled = standardizeMatrix(matrix);
  const pca = new PCA(scaled, { center: false, scale: false });

  const explained = pca.getExplainedVariance(); // array of ratios
  const cumulative = [];
  explained.reduce((acc, v, i) => {
    cumulative[i] = acc + v;
    return cumulative[i];
  }, 0);

  const projected = pca.predict(scaled).to2DArray();
  // Keep first two components for the 2D scatter.
  const projection2D = projected.map((r) => [r[0], r[1] ?? 0]);

  // Loadings: eigenvectors describing each feature's contribution.
  const loadingsMatrix = pca.getLoadings().to2DArray();
  const loadings = columns.map((col, i) => ({
    feature: col,
    pc1: round(loadingsMatrix[0]?.[i] ?? 0),
    pc2: round(loadingsMatrix[1]?.[i] ?? 0),
  }));

  return {
    columns,
    explained: explained.map((v) => round(v)),
    cumulative: cumulative.map((v) => round(v)),
    projection2D,
    loadings,
    nComponents: explained.length,
  };
}

function round(n, d = 4) {
  const f = Math.pow(10, d);
  return Math.round(n * f) / f;
}
