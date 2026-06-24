// ---------------------------------------------------------------------------
// cleaningUtils.js
// Missing-value imputation, category standardization, outlier detection,
// normalization, encoding, and merge helpers.
// ---------------------------------------------------------------------------
import * as ss from 'simple-statistics';
import { isMissing, numericValues } from './dataUtils.js';
import { mode } from './statsUtils.js';

// ----- Missing value handling ----------------------------------------------
// Fill missing values in one column using the chosen strategy.
// strategy: 'mean' | 'median' | 'mode' | 'ffill' | 'imputer'
export function fillMissing(data, col, strategy) {
  const rows = data.map((r) => ({ ...r }));
  const numericVals = numericValues(rows, col);

  let fillValue = null;
  if (strategy === 'mean' && numericVals.length) fillValue = ss.mean(numericVals);
  else if (strategy === 'median' && numericVals.length) fillValue = ss.median(numericVals);
  else if (strategy === 'mode') {
    const present = rows.map((r) => r[col]).filter((v) => !isMissing(v));
    fillValue = mode(present);
  } else if (strategy === 'imputer') {
    // "Simple imputer style": numeric -> mean, categorical -> mode.
    if (numericVals.length) fillValue = ss.mean(numericVals);
    else fillValue = mode(rows.map((r) => r[col]).filter((v) => !isMissing(v)));
  }

  if (strategy === 'ffill') {
    // Forward fill: carry the last seen value down.
    let last = null;
    rows.forEach((row) => {
      if (isMissing(row[col])) {
        if (last !== null) row[col] = last;
      } else {
        last = row[col];
      }
    });
    return rows;
  }

  rows.forEach((row) => {
    if (isMissing(row[col])) row[col] = fillValue;
  });
  return rows;
}

// ----- Category standardization --------------------------------------------
// Normalize gender-like values to "Male" / "Female".
export function standardizeGender(data, col) {
  const maleSet = new Set(['male', 'm']);
  const femaleSet = new Set(['female', 'f']);
  return data.map((row) => {
    const v = row[col];
    if (isMissing(v)) return { ...row };
    const key = String(v).trim().toLowerCase();
    let next = v;
    if (maleSet.has(key)) next = 'Male';
    else if (femaleSet.has(key)) next = 'Female';
    return { ...row, [col]: next };
  });
}

// Trim whitespace and title-case a categorical column to fix inconsistent text.
export function standardizeCategory(data, col) {
  return data.map((row) => {
    const v = row[col];
    if (isMissing(v) || typeof v === 'number') return { ...row };
    const cleaned = String(v).trim().replace(/\s+/g, ' ').toLowerCase();
    const titled = cleaned.replace(/\b\w/g, (c) => c.toUpperCase());
    return { ...row, [col]: titled };
  });
}

// ----- Outlier detection (IQR method) --------------------------------------
export function iqrStats(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const q1 = ss.quantile(sorted, 0.25);
  const q3 = ss.quantile(sorted, 0.75);
  const iqr = q3 - q1;
  const lower = q1 - 1.5 * iqr;
  const upper = q3 + 1.5 * iqr;
  return { q1, q3, iqr, lower, upper };
}

export function detectOutliers(data, col) {
  const values = numericValues(data, col);
  if (values.length === 0) return { count: 0, q1: 0, q3: 0, iqr: 0, lower: 0, upper: 0 };
  const { q1, q3, iqr, lower, upper } = iqrStats(values);
  const count = values.filter((v) => v < lower || v > upper).length;
  return { q1, q3, iqr, lower, upper, count };
}

// Remove rows whose value in `col` falls outside the IQR bounds.
export function removeOutliers(data, col) {
  const { lower, upper } = detectOutliers(data, col);
  return data.filter((row) => {
    const v = row[col];
    if (typeof v !== 'number' || Number.isNaN(v)) return true; // keep non-numeric / missing
    return v >= lower && v <= upper;
  });
}

// Apply domain constraints (e.g. age 0–100). Rows violating the rule are dropped.
export function applyDomainConstraint(data, col, min, max) {
  return data.filter((row) => {
    const v = row[col];
    if (typeof v !== 'number' || Number.isNaN(v)) return true;
    if (min !== null && v < min) return false;
    if (max !== null && v > max) return false;
    return true;
  });
}

// ----- Normalization & scaling ---------------------------------------------
// Min-Max scaling to the [0, 1] range.
export function minMaxScale(data, col) {
  const values = numericValues(data, col);
  if (values.length === 0) return data.map((r) => ({ ...r }));
  const min = ss.min(values);
  const max = ss.max(values);
  const range = max - min || 1;
  return data.map((row) => {
    const v = row[col];
    if (typeof v !== 'number') return { ...row };
    return { ...row, [col]: (v - min) / range };
  });
}

// Z-score standardization (mean 0, std 1).
export function zScoreStandardize(data, col) {
  const values = numericValues(data, col);
  if (values.length === 0) return data.map((r) => ({ ...r }));
  const mean = ss.mean(values);
  const std = ss.standardDeviation(values) || 1;
  return data.map((row) => {
    const v = row[col];
    if (typeof v !== 'number') return { ...row };
    return { ...row, [col]: (v - mean) / std };
  });
}

// ----- Encoding ------------------------------------------------------------
// Label encoding: map each distinct category to an integer 0..n-1.
export function labelEncode(data, col) {
  const categories = [...new Set(data.map((r) => r[col]).filter((v) => !isMissing(v)))];
  const mapping = new Map(categories.map((c, i) => [c, i]));
  const rows = data.map((row) => {
    const v = row[col];
    if (isMissing(v)) return { ...row };
    return { ...row, [col]: mapping.get(v) };
  });
  return { rows, mapping: Object.fromEntries(categories.map((c, i) => [c, i])) };
}

// One-hot encoding: replace the column with one 0/1 column per category.
export function oneHotEncode(data, col) {
  const categories = [...new Set(data.map((r) => r[col]).filter((v) => !isMissing(v)))];
  const rows = data.map((row) => {
    const newRow = { ...row };
    const v = newRow[col];
    delete newRow[col];
    categories.forEach((cat) => {
      newRow[`${col}_${cat}`] = v === cat ? 1 : 0;
    });
    return newRow;
  });
  return { rows, categories };
}

// ----- Merge / integration --------------------------------------------------
// Join two datasets on key columns. type: inner | left | right | outer.
export function mergeDatasets(left, right, leftKey, rightKey, type) {
  // Index the right dataset by key value for quick lookup.
  const rightIndex = new Map();
  right.forEach((row) => {
    const k = row[rightKey];
    if (!rightIndex.has(k)) rightIndex.set(k, []);
    rightIndex.get(k).push(row);
  });

  const rightCols = right.length ? Object.keys(right[0]) : [];
  const leftCols = left.length ? Object.keys(left[0]) : [];

  // Helper to combine a left+right pair, prefixing right-side name clashes.
  const combine = (l, r) => {
    const merged = { ...(l || {}) };
    rightCols.forEach((c) => {
      if (c === rightKey && l) return; // key already present from left
      const name = leftCols.includes(c) ? `${c}_right` : c;
      merged[name] = r ? r[c] : null;
    });
    // For right-only rows, make sure left columns exist as null.
    leftCols.forEach((c) => {
      if (!(c in merged)) merged[c] = l ? l[c] : null;
    });
    return merged;
  };

  const result = [];
  const matchedRightKeys = new Set();

  left.forEach((l) => {
    const matches = rightIndex.get(l[leftKey]) || [];
    if (matches.length) {
      matches.forEach((r) => {
        matchedRightKeys.add(l[leftKey]);
        result.push(combine(l, r));
      });
    } else if (type === 'left' || type === 'outer') {
      result.push(combine(l, null));
    }
  });

  // Add unmatched right rows for right / outer joins.
  if (type === 'right' || type === 'outer') {
    right.forEach((r) => {
      const k = r[rightKey];
      const existedInLeft = left.some((l) => l[leftKey] === k);
      if (!existedInLeft) {
        result.push(combine(null, r));
      }
    });
  }

  return result;
}
