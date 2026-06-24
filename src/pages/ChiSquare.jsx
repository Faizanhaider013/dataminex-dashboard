import { useState, useMemo } from 'react';
import Card from '../components/Card.jsx';
import Alert from '../components/Alert.jsx';
import NoData from '../components/NoData.jsx';
import StatCard from '../components/StatCard.jsx';
import { useData } from '../context/DataContext.jsx';
import { classifyColumns } from '../utils/dataUtils.js';
import { chiSquareTest } from '../utils/statsUtils.js';

// Render a contingency / expected-frequency matrix as an HTML table.
function MatrixTable({ rowLabels, colLabels, matrix, title }) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-gray-700">{title}</p>
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-3 py-2 text-left font-semibold text-gray-700"></th>
              {colLabels.map((c) => (
                <th key={c} className="px-3 py-2 text-left font-semibold text-gray-700">{String(c)}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rowLabels.map((rl, i) => (
              <tr key={rl} className="hover:bg-gray-50">
                <td className="px-3 py-2 font-medium text-gray-800">{String(rl)}</td>
                {matrix[i].map((v, j) => (
                  <td key={j} className="px-3 py-2 text-gray-700">{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function ChiSquare() {
  const { data, hasData } = useData();
  const { categorical } = useMemo(
    () => (hasData ? classifyColumns(data) : { categorical: [] }),
    [data, hasData]
  );
  const [colA, setColA] = useState('');
  const [colB, setColB] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  if (!hasData) return <NoData />;
  if (categorical.length < 2) {
    return (
      <div className="space-y-6">
        <Alert type="warning">You need at least two categorical columns for a chi-square test.</Alert>
      </div>
    );
  }

  const a = colA || categorical[0];
  const b = colB || categorical[1];

  function handleRun() {
    setError('');
    if (a === b) {
      setError('Please choose two different columns.');
      setResult(null);
      return;
    }
    setResult(chiSquareTest(data, a, b));
  }

  return (
    <div className="space-y-6">
      <Card title="Select two categorical columns">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="label">Variable A</label>
            <select className="select" value={a} onChange={(e) => setColA(e.target.value)}>
              {categorical.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Variable B</label>
            <select className="select" value={b} onChange={(e) => setColB(e.target.value)}>
              {categorical.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button className="btn-primary w-full" onClick={handleRun}>Run chi-square test</button>
          </div>
        </div>
        {error && <div className="mt-3"><Alert type="error">{error}</Alert></div>}
      </Card>

      {result && (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <StatCard label="Chi-square" value={result.chiSquare} />
            <StatCard label="Degrees of freedom" value={result.df} />
            <StatCard label="p-value" value={result.pValue} />
            <StatCard
              label="Result"
              value={result.significant ? 'Significant' : 'Not significant'}
              accent={result.significant ? 'green' : 'amber'}
            />
          </div>

          <Card title="Tables">
            <div className="space-y-6">
              <MatrixTable
                title="Observed contingency table"
                rowLabels={result.rowsCats}
                colLabels={result.colsCats}
                matrix={result.observed}
              />
              <MatrixTable
                title="Expected frequency table"
                rowLabels={result.rowsCats}
                colLabels={result.colsCats}
                matrix={result.expected}
              />
            </div>
          </Card>

          <Alert type={result.significant ? 'success' : 'info'}>
            {result.significant
              ? `Since p-value (${result.pValue}) < 0.05, there is a statistically significant relationship between "${a}" and "${b}".`
              : `Since p-value (${result.pValue}) ≥ 0.05, there is no statistically significant relationship between "${a}" and "${b}".`}
          </Alert>
        </>
      )}
    </div>
  );
}
