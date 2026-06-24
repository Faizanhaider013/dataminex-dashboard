import { useState, useMemo } from 'react';
import Card from '../components/Card.jsx';
import NoData from '../components/NoData.jsx';
import PlotCard from '../components/PlotCard.jsx';
import { useData } from '../context/DataContext.jsx';
import { classifyColumns, numericValues, isMissing } from '../utils/dataUtils.js';
import { correlationMatrix } from '../utils/statsUtils.js';
import {
  baseLayout,
  valueCounts,
  kdeCurve,
  trendLine,
  binnedMeans,
  groupedCounts,
} from '../utils/vizUtils.js';

const CHART_TYPES = [
  { value: 'histogram', label: 'Histogram' },
  { value: 'histogram_kde', label: 'Histogram + KDE line' },
  { value: 'bar', label: 'Bar chart (category count)' },
  { value: 'grouped_bar', label: 'Grouped bar (category vs group)' },
  { value: 'scatter', label: 'Scatter plot' },
  { value: 'scatter_trend', label: 'Scatter + trend line' },
  { value: 'scatter_color', label: 'Scatter colored by category' },
  { value: 'box', label: 'Box plot' },
  { value: 'pie', label: 'Pie chart' },
  { value: 'line_bins', label: 'Line over numeric bins' },
  { value: 'heatmap', label: 'Correlation heatmap' },
  { value: 'pairplot', label: 'Pair plot grid' },
];

const COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#8b5cf6', '#14b8a6'];

export default function DataVisualization() {
  const { data, hasData } = useData();
  const { numeric, categorical } = useMemo(
    () => (hasData ? classifyColumns(data) : { numeric: [], categorical: [] }),
    [data, hasData]
  );
  const [chart, setChart] = useState('histogram');
  const [xCol, setXCol] = useState('');
  const [yCol, setYCol] = useState('');
  const [groupCol, setGroupCol] = useState('');

  if (!hasData) return <NoData />;

  // Sensible defaults for the current chart's required columns.
  const x = xCol || numeric[0] || categorical[0];
  const y = yCol || numeric[1] || numeric[0];
  const group = groupCol || categorical[0];

  // Build Plotly data + layout for the selected chart type.
  function buildChart() {
    switch (chart) {
      case 'histogram':
        return {
          data: [{ type: 'histogram', x: numericValues(data, x), marker: { color: COLORS[0] } }],
          layout: baseLayout(`Histogram of ${x}`),
        };
      case 'histogram_kde': {
        const values = numericValues(data, x);
        const kde = kdeCurve(values);
        return {
          data: [
            { type: 'histogram', x: values, histnorm: 'probability density', name: x, marker: { color: COLORS[0], opacity: 0.6 } },
            { type: 'scatter', mode: 'lines', x: kde.x, y: kde.y, name: 'KDE', line: { color: COLORS[1], width: 3 } },
          ],
          layout: baseLayout(`Histogram + KDE of ${x}`),
        };
      }
      case 'bar': {
        const vc = valueCounts(data, x, 25);
        return {
          data: [{ type: 'bar', x: vc.labels, y: vc.counts, marker: { color: COLORS[0] } }],
          layout: baseLayout(`Counts of ${x}`),
        };
      }
      case 'grouped_bar': {
        const gc = groupedCounts(data, x, group);
        return {
          data: gc.groups.map((g, i) => ({
            type: 'bar',
            name: String(g),
            x: gc.categories,
            y: gc.series[g],
            marker: { color: COLORS[i % COLORS.length] },
          })),
          layout: baseLayout(`${x} grouped by ${group}`, { barmode: 'group' }),
        };
      }
      case 'scatter':
        return {
          data: [{ type: 'scatter', mode: 'markers', x: data.map((r) => r[x]), y: data.map((r) => r[y]), marker: { color: COLORS[0], size: 7, opacity: 0.7 } }],
          layout: baseLayout(`${y} vs ${x}`, { xaxis: { title: x }, yaxis: { title: y } }),
        };
      case 'scatter_trend': {
        const xs = data.map((r) => r[x]);
        const ys = data.map((r) => r[y]);
        const tl = trendLine(xs, ys);
        return {
          data: [
            { type: 'scatter', mode: 'markers', name: 'data', x: xs, y: ys, marker: { color: COLORS[0], size: 7, opacity: 0.7 } },
            { type: 'scatter', mode: 'lines', name: 'trend', x: tl.x, y: tl.y, line: { color: COLORS[5], width: 3 } },
          ],
          layout: baseLayout(`${y} vs ${x} with trend line`, { xaxis: { title: x }, yaxis: { title: y } }),
        };
      }
      case 'scatter_color': {
        const cats = [...new Set(data.map((r) => r[group]).filter((v) => !isMissing(v)))];
        return {
          data: cats.map((cat, i) => {
            const subset = data.filter((r) => r[group] === cat);
            return {
              type: 'scatter',
              mode: 'markers',
              name: String(cat),
              x: subset.map((r) => r[x]),
              y: subset.map((r) => r[y]),
              marker: { color: COLORS[i % COLORS.length], size: 7, opacity: 0.75 },
            };
          }),
          layout: baseLayout(`${y} vs ${x} colored by ${group}`, { xaxis: { title: x }, yaxis: { title: y } }),
        };
      }
      case 'box':
        return {
          data: [{ type: 'box', y: numericValues(data, x), name: x, marker: { color: COLORS[0] }, boxmean: true }],
          layout: baseLayout(`Box plot of ${x}`),
        };
      case 'pie': {
        const vc = valueCounts(data, x, 12);
        return {
          data: [{ type: 'pie', labels: vc.labels, values: vc.counts, marker: { colors: COLORS } }],
          layout: baseLayout(`Share of ${x}`),
        };
      }
      case 'line_bins': {
        const bm = binnedMeans(data, x, y, 8);
        return {
          data: [{ type: 'scatter', mode: 'lines+markers', x: bm.x, y: bm.y, line: { color: COLORS[0], width: 3 } }],
          layout: baseLayout(`Mean ${y} across ${x} bins`, { xaxis: { title: `${x} (binned)` }, yaxis: { title: `avg ${y}` } }),
        };
      }
      case 'heatmap': {
        const { columns, matrix } = correlationMatrix(data, numeric);
        return {
          data: [{ type: 'heatmap', z: matrix, x: columns, y: columns, colorscale: 'RdBu', zmid: 0, zmin: -1, zmax: 1 }],
          layout: baseLayout('Correlation heatmap', { height: 500 }),
        };
      }
      default:
        return null;
    }
  }

  // Pair plot: an N×N grid of scatter plots for the first numeric columns.
  function PairPlot() {
    const cols = numeric.slice(0, 4); // cap to keep it readable
    if (cols.length < 2) return <p className="text-sm text-gray-500">Need at least 2 numeric columns.</p>;
    return (
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols.length}, minmax(0, 1fr))` }}>
        {cols.flatMap((rowCol) =>
          cols.map((colCol) => {
            const isDiag = rowCol === colCol;
            const trace = isDiag
              ? [{ type: 'histogram', x: numericValues(data, rowCol), marker: { color: COLORS[0] } }]
              : [{ type: 'scatter', mode: 'markers', x: data.map((r) => r[colCol]), y: data.map((r) => r[rowCol]), marker: { color: COLORS[0], size: 4, opacity: 0.6 } }];
            return (
              <PlotCard
                key={`${rowCol}-${colCol}`}
                data={trace}
                layout={baseLayout('', { margin: { t: 20, r: 10, b: 30, l: 35 }, xaxis: { title: colCol }, yaxis: { title: rowCol } })}
                style={{ height: '200px' }}
              />
            );
          })
        )}
      </div>
    );
  }

  const built = chart === 'pairplot' ? null : buildChart();

  // Decide which column selectors are relevant for the current chart.
  const needsX = chart !== 'pairplot' && chart !== 'heatmap';
  const needsY = ['scatter', 'scatter_trend', 'scatter_color', 'line_bins'].includes(chart);
  const needsGroup = ['grouped_bar', 'scatter_color'].includes(chart);
  const xOptions = ['bar', 'pie'].includes(chart)
    ? categorical
    : ['grouped_bar'].includes(chart)
    ? categorical
    : numeric;

  return (
    <div className="space-y-6">
      <Card title="Chart builder">
        <div className="grid gap-4 md:grid-cols-4">
          <div>
            <label className="label">Chart type</label>
            <select className="select" value={chart} onChange={(e) => setChart(e.target.value)}>
              {CHART_TYPES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
          {needsX && (
            <div>
              <label className="label">{needsY ? 'X axis' : 'Column'}</label>
              <select className="select" value={x} onChange={(e) => setXCol(e.target.value)}>
                {xOptions.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          )}
          {needsY && (
            <div>
              <label className="label">Y axis</label>
              <select className="select" value={y} onChange={(e) => setYCol(e.target.value)}>
                {numeric.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          )}
          {needsGroup && (
            <div>
              <label className="label">Group / color by</label>
              <select className="select" value={group} onChange={(e) => setGroupCol(e.target.value)}>
                {categorical.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      </Card>

      <Card>
        {chart === 'pairplot' ? <PairPlot /> : built && <PlotCard data={built.data} layout={built.layout} />}
      </Card>
    </div>
  );
}
