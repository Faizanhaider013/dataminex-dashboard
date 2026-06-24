// ---------------------------------------------------------------------------
// statsUtils.js
// Descriptive statistics + chi-square helpers.
// Uses simple-statistics for the heavy lifting and jstat for the p-value.
// ---------------------------------------------------------------------------
import * as ss from 'simple-statistics';
import jStat from 'jstat';
import { classifyColumns, numericValues, isMissing } from './dataUtils.js';

// Compute summary statistics for every numeric column.
// Returns an array of objects, one per numeric column.
export function summaryStatistics(data) {
  const { numeric } = classifyColumns(data);
  return numeric.map((col) => {
    const values = numericValues(data, col);
    if (values.length === 0) {
      return { column: col, count: 0 };
    }
    return {
      column: col,
      count: values.length,
      mean: round(ss.mean(values)),
      std: values.length > 1 ? round(ss.standardDeviation(values)) : 0,
      min: round(ss.min(values)),
      q1: round(ss.quantile(values, 0.25)),
      median: round(ss.median(values)),
      q3: round(ss.quantile(values, 0.75)),
      max: round(ss.max(values)),
    };
  });
}

// Round to 4 decimals to keep tables readable.
export function round(n, digits = 4) {
  if (typeof n !== 'number' || Number.isNaN(n)) return n;
  const f = Math.pow(10, digits);
  return Math.round(n * f) / f;
}

// Mode (most frequent value) for any column.
export function mode(values) {
  const counts = new Map();
  values.forEach((v) => counts.set(v, (counts.get(v) || 0) + 1));
  let best = null;
  let bestCount = -1;
  counts.forEach((count, value) => {
    if (count > bestCount) {
      best = value;
      bestCount = count;
    }
  });
  return best;
}

// Pearson correlation matrix for a list of numeric columns.
// Returns { columns, matrix } where matrix[i][j] is the correlation.
export function correlationMatrix(data, columns) {
  const series = columns.map((col) =>
    data.map((row) => row[col])
  );

  const matrix = columns.map((_, i) =>
    columns.map((__, j) => {
      // Use only rows where both columns have numeric values.
      const xs = [];
      const ys = [];
      for (let k = 0; k < data.length; k += 1) {
        const a = series[i][k];
        const b = series[j][k];
        if (typeof a === 'number' && typeof b === 'number' && !Number.isNaN(a) && !Number.isNaN(b)) {
          xs.push(a);
          ys.push(b);
        }
      }
      if (xs.length < 2) return i === j ? 1 : 0;
      try {
        return round(ss.sampleCorrelation(xs, ys));
      } catch {
        return 0;
      }
    })
  );

  return { columns, matrix };
}

// ----- Chi-square test of independence -------------------------------------
// Builds the contingency table, expected frequencies, statistic, df and p-value.
export function chiSquareTest(data, colA, colB) {
  // Distinct categories for each column (ignoring missing values).
  const rowsCats = [...new Set(data.map((r) => r[colA]).filter((v) => !isMissing(v)))];
  const colsCats = [...new Set(data.map((r) => r[colB]).filter((v) => !isMissing(v)))];

  // Observed contingency table.
  const observed = rowsCats.map(() => colsCats.map(() => 0));
  data.forEach((row) => {
    const a = row[colA];
    const b = row[colB];
    if (isMissing(a) || isMissing(b)) return;
    const i = rowsCats.indexOf(a);
    const j = colsCats.indexOf(b);
    if (i >= 0 && j >= 0) observed[i][j] += 1;
  });

  // Row totals, column totals, grand total.
  const rowTotals = observed.map((r) => r.reduce((s, v) => s + v, 0));
  const colTotals = colsCats.map((_, j) =>
    observed.reduce((s, r) => s + r[j], 0)
  );
  const grandTotal = rowTotals.reduce((s, v) => s + v, 0);

  // Expected frequencies = (rowTotal * colTotal) / grandTotal.
  const expected = rowsCats.map((_, i) =>
    colsCats.map((__, j) =>
      grandTotal === 0 ? 0 : (rowTotals[i] * colTotals[j]) / grandTotal
    )
  );

  // Chi-square statistic = sum((O - E)^2 / E).
  let chiSquare = 0;
  for (let i = 0; i < rowsCats.length; i += 1) {
    for (let j = 0; j < colsCats.length; j += 1) {
      const e = expected[i][j];
      if (e > 0) {
        chiSquare += Math.pow(observed[i][j] - e, 2) / e;
      }
    }
  }

  const df = (rowsCats.length - 1) * (colsCats.length - 1);
  // p-value = 1 - CDF of the chi-square distribution at the statistic.
  const pValue = df > 0 ? 1 - jStat.chisquare.cdf(chiSquare, df) : 1;

  return {
    rowsCats,
    colsCats,
    observed,
    expected: expected.map((r) => r.map((v) => round(v))),
    chiSquare: round(chiSquare),
    df,
    pValue: round(pValue, 6),
    significant: pValue < 0.05,
  };
}

// Variance of a numeric column (population variance via simple-statistics).
export function variance(values) {
  if (values.length < 2) return 0;
  return ss.variance(values);
}
