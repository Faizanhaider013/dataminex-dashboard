import { useState, useMemo } from 'react';
import Card from '../components/Card.jsx';
import Alert from '../components/Alert.jsx';
import NoData from '../components/NoData.jsx';
import PlotCard from '../components/PlotCard.jsx';
import { useData } from '../context/DataContext.jsx';
import { classifyColumns } from '../utils/dataUtils.js';
import { correlationMatrix } from '../utils/statsUtils.js';
import { baseLayout } from '../utils/vizUtils.js';
import { varianceThreshold, correlationFilter, runPCA } from '../utils/pcaUtils.js';

export default function PCAReduction() {
  const { data, hasData } = useData();
  const { numeric } = useMemo(
    () => (hasData ? classifyColumns(data) : { numeric: [] }),
    [data, hasData]
  );

  const [varThreshold, setVarThreshold] = useState(0);
  const [corrCutoff, setCorrCutoff] = useState(0.9);
  const [activeCols, setActiveCols] = useState(null); // columns surviving filters
  const [message, setMessage] = useState(null);
  const [pca, setPca] = useState(null);

  if (!hasData) return <NoData />;
  if (numeric.length < 2) {
    return (
      <div className="space-y-6">
        <Alert type="warning">PCA needs at least two numeric columns.</Alert>
      </div>
    );
  }

  const cols = activeCols || numeric;
  const { columns: heatCols, matrix } = correlationMatrix(data, cols);

  function handleVariance() {
    const { kept, removed } = varianceThreshold(data, cols, Number(varThreshold));
    setActiveCols(kept);
    setMessage({
      type: 'success',
      text: removed.length
        ? `Removed ${removed.length} low-variance column(s): ${removed.join(', ')}.`
        : 'No columns were below the variance threshold.',
    });
  }

  function handleCorrFilter() {
    const { kept, removed } = correlationFilter(data, cols, Number(corrCutoff));
    setActiveCols(kept);
    setMessage({
      type: 'success',
      text: removed.length
        ? `Removed ${removed.length} highly-correlated column(s): ${removed.join(', ')}.`
        : 'No highly-correlated columns found.',
    });
  }

  function handleRunPCA() {
    const result = runPCA(data, cols);
    if (!result) {
      setMessage({ type: 'error', text: 'Not enough complete numeric rows/columns for PCA.' });
      return;
    }
    setPca(result);
    setMessage({ type: 'success', text: `PCA computed on ${cols.length} standardized features.` });
  }

  function resetCols() {
    setActiveCols(null);
    setPca(null);
    setMessage(null);
  }

  return (
    <div className="space-y-6">
      {message && <Alert type={message.type}>{message.text}</Alert>}

      <Card
        title="Active numeric features"
        subtitle={cols.join(', ')}
        actions={<button className="btn-secondary" onClick={resetCols}>Reset features</button>}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg bg-gray-50 p-4">
            <label className="label">Variance threshold</label>
            <p className="mb-2 text-xs text-gray-500">Remove numeric features whose variance ≤ threshold.</p>
            <div className="flex gap-2">
              <input
                type="number"
                step="0.01"
                className="input"
                value={varThreshold}
                onChange={(e) => setVarThreshold(e.target.value)}
              />
              <button className="btn-secondary shrink-0" onClick={handleVariance}>Apply</button>
            </div>
          </div>
          <div className="rounded-lg bg-gray-50 p-4">
            <label className="label">Correlation cutoff</label>
            <p className="mb-2 text-xs text-gray-500">Drop one of each pair with |correlation| ≥ cutoff.</p>
            <div className="flex gap-2">
              <input
                type="number"
                step="0.05"
                min="0"
                max="1"
                className="input"
                value={corrCutoff}
                onChange={(e) => setCorrCutoff(e.target.value)}
              />
              <button className="btn-secondary shrink-0" onClick={handleCorrFilter}>Apply</button>
            </div>
          </div>
        </div>
      </Card>

      <Card title="Correlation heatmap">
        <PlotCard
          data={[{ type: 'heatmap', z: matrix, x: heatCols, y: heatCols, colorscale: 'RdBu', zmid: 0, zmin: -1, zmax: 1 }]}
          layout={baseLayout('Feature correlation', { height: 450 })}
        />
      </Card>

      <Card title="Principal Component Analysis" actions={<button className="btn-primary" onClick={handleRunPCA}>Run PCA</button>}>
        {!pca ? (
          <p className="text-sm text-gray-500">Run PCA to see scree plot, cumulative variance, 2D projection and loadings.</p>
        ) : (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <PlotCard
                data={[{ type: 'bar', x: pca.explained.map((_, i) => `PC${i + 1}`), y: pca.explained, marker: { color: '#6366f1' } }]}
                layout={baseLayout('Scree plot (explained variance ratio)', { yaxis: { title: 'ratio' } })}
              />
              <PlotCard
                data={[{ type: 'scatter', mode: 'lines+markers', x: pca.cumulative.map((_, i) => `PC${i + 1}`), y: pca.cumulative, line: { color: '#10b981', width: 3 } }]}
                layout={baseLayout('Cumulative explained variance', { yaxis: { title: 'cumulative', range: [0, 1] } })}
              />
            </div>

            <PlotCard
              data={[{
                type: 'scatter',
                mode: 'markers',
                x: pca.projection2D.map((p) => p[0]),
                y: pca.projection2D.map((p) => p[1]),
                marker: { color: '#6366f1', size: 7, opacity: 0.7 },
              }]}
              layout={baseLayout('2D PCA projection (PC1 vs PC2)', { xaxis: { title: 'PC1' }, yaxis: { title: 'PC2' } })}
            />

            <div>
              <p className="mb-2 text-sm font-medium text-gray-700">Feature loadings</p>
              <div className="overflow-x-auto rounded-lg border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left font-semibold text-gray-700">Feature</th>
                      <th className="px-3 py-2 text-left font-semibold text-gray-700">PC1</th>
                      <th className="px-3 py-2 text-left font-semibold text-gray-700">PC2</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {pca.loadings.map((l) => (
                      <tr key={l.feature} className="hover:bg-gray-50">
                        <td className="px-3 py-2 font-medium text-gray-800">{l.feature}</td>
                        <td className="px-3 py-2">{l.pc1}</td>
                        <td className="px-3 py-2">{l.pc2}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
