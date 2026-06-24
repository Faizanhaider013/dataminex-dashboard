// ---------------------------------------------------------------------------
// vizUtils.js
// Helpers that build Plotly trace/layout objects so the page components stay
// declarative and small.
// ---------------------------------------------------------------------------
import * as ss from 'simple-statistics';
import { numericValues, isMissing } from './dataUtils.js';

const FONT = { family: 'Inter, system-ui, sans-serif' };

// Shared layout used by most charts.
export function baseLayout(title, extra = {}) {
  return {
    title: { text: title, font: { ...FONT, size: 16 } },
    font: FONT,
    margin: { t: 50, r: 20, b: 50, l: 60 },
    paper_bgcolor: 'white',
    plot_bgcolor: 'white',
    autosize: true,
    ...extra,
  };
}

// Frequency table for a categorical column -> { labels, counts } sorted desc.
export function valueCounts(data, col, limit = 30) {
  const counts = new Map();
  data.forEach((row) => {
    const v = row[col];
    if (isMissing(v)) return;
    counts.set(v, (counts.get(v) || 0) + 1);
  });
  const entries = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit);
  return {
    labels: entries.map((e) => String(e[0])),
    counts: entries.map((e) => e[1]),
  };
}

// Simple Gaussian-KDE-like density curve sampled across the value range.
// Returns { x, y } suitable for a smooth line trace overlaid on a histogram.
export function kdeCurve(values, points = 80) {
  if (values.length < 2) return { x: [], y: [] };
  const min = ss.min(values);
  const max = ss.max(values);
  const std = ss.standardDeviation(values) || 1;
  // Silverman's rule of thumb for bandwidth.
  const bandwidth = 1.06 * std * Math.pow(values.length, -1 / 5) || 1;
  const x = [];
  const y = [];
  const step = (max - min) / (points - 1) || 1;
  for (let i = 0; i < points; i += 1) {
    const xi = min + i * step;
    // Sum of Gaussian kernels centered at each data point.
    let density = 0;
    for (let j = 0; j < values.length; j += 1) {
      const u = (xi - values[j]) / bandwidth;
      density += Math.exp(-0.5 * u * u) / Math.sqrt(2 * Math.PI);
    }
    density /= values.length * bandwidth;
    x.push(xi);
    y.push(density);
  }
  return { x, y };
}

// Ordinary-least-squares trend line over (x, y) pairs.
export function trendLine(xs, ys) {
  const pairs = xs
    .map((x, i) => [x, ys[i]])
    .filter(([x, y]) => typeof x === 'number' && typeof y === 'number' && !Number.isNaN(x) && !Number.isNaN(y));
  if (pairs.length < 2) return { x: [], y: [] };
  const { m, b } = ss.linearRegression(pairs);
  const minX = ss.min(pairs.map((p) => p[0]));
  const maxX = ss.max(pairs.map((p) => p[0]));
  return { x: [minX, maxX], y: [m * minX + b, m * maxX + b] };
}

// Bucket a numeric column into N bins and average a target column per bin.
// Used for "line plot over numeric bins / age groups".
export function binnedMeans(data, xCol, yCol, bins = 8) {
  const xs = numericValues(data, xCol);
  if (xs.length === 0) return { x: [], y: [] };
  const min = ss.min(xs);
  const max = ss.max(xs);
  const width = (max - min) / bins || 1;
  const buckets = Array.from({ length: bins }, () => []);
  data.forEach((row) => {
    const x = row[xCol];
    const y = row[yCol];
    if (typeof x !== 'number' || typeof y !== 'number') return;
    let idx = Math.floor((x - min) / width);
    if (idx >= bins) idx = bins - 1;
    if (idx < 0) idx = 0;
    buckets[idx].push(y);
  });
  const x = [];
  const y = [];
  buckets.forEach((bucket, i) => {
    const center = min + width * (i + 0.5);
    x.push(Number(center.toFixed(2)));
    y.push(bucket.length ? Number(ss.mean(bucket).toFixed(4)) : null);
  });
  return { x, y };
}

// Group `valueCol` counts by a second category for grouped bar charts.
// Returns { groups, categories, series } where series[group] = counts[].
export function groupedCounts(data, catCol, groupCol, limit = 12) {
  const categories = [...new Set(data.map((r) => r[catCol]).filter((v) => !isMissing(v)))].slice(0, limit);
  const groups = [...new Set(data.map((r) => r[groupCol]).filter((v) => !isMissing(v)))].slice(0, limit);
  const series = {};
  groups.forEach((g) => {
    series[g] = categories.map(
      (cat) =>
        data.filter((r) => r[catCol] === cat && r[groupCol] === g).length
    );
  });
  return { groups, categories: categories.map(String), series };
}
