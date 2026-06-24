import Plot from 'react-plotly.js';

// Thin wrapper around react-plotly.js with responsive defaults so every chart
// resizes to its container and hides the Plotly mode-bar clutter.
export default function PlotCard({ data, layout, style }) {
  return (
    <Plot
      data={data}
      layout={{ ...layout }}
      useResizeHandler
      style={{ width: '100%', height: '400px', ...style }}
      config={{ responsive: true, displaylogo: false, displayModeBar: 'hover' }}
    />
  );
}
