import { useState, useMemo } from 'react';
import Card from '../components/Card.jsx';
import Alert from '../components/Alert.jsx';
import NoData from '../components/NoData.jsx';
import DataTable from '../components/DataTable.jsx';
import { useData } from '../context/DataContext.jsx';
import { classifyColumns, getColumns, isMissing } from '../utils/dataUtils.js';

// Fisher–Yates shuffle for an unbiased random sample.
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function Sampling() {
  const { data, hasData, updateData } = useData();
  const { categorical } = useMemo(
    () => (hasData ? classifyColumns(data) : { categorical: [] }),
    [data, hasData]
  );
  const [fraction, setFraction] = useState(0.5);
  const [strataCol, setStrataCol] = useState('');
  const [sample, setSample] = useState(null);
  const [message, setMessage] = useState(null);

  if (!hasData) return <NoData />;

  // Random sampling: take a random fraction of rows.
  function handleRandom() {
    const n = Math.max(1, Math.round(data.length * Number(fraction)));
    const result = shuffle(data).slice(0, n);
    setSample(result);
    setMessage({ type: 'success', text: `Random sample of ${result.length} row(s) (${(fraction * 100).toFixed(0)}%).` });
  }

  // Stratified sampling: keep the same fraction within each category group.
  function handleStratified() {
    const col = strataCol || categorical[0];
    if (!col) {
      setMessage({ type: 'error', text: 'No categorical column for stratification.' });
      return;
    }
    const groups = new Map();
    data.forEach((row) => {
      const key = isMissing(row[col]) ? '__missing__' : row[col];
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(row);
    });
    const result = [];
    groups.forEach((rows) => {
      const n = Math.max(1, Math.round(rows.length * Number(fraction)));
      result.push(...shuffle(rows).slice(0, n));
    });
    setSample(result);
    setMessage({
      type: 'success',
      text: `Stratified sample of ${result.length} row(s) across "${col}" (${(fraction * 100).toFixed(0)}% per group).`,
    });
  }

  function applySample() {
    if (!sample) return;
    updateData(sample);
    setMessage({ type: 'success', text: 'Sample is now the working dataset.' });
  }

  return (
    <div className="space-y-6">
      {message && <Alert type={message.type}>{message.text}</Alert>}

      <Card title="Sample fraction">
        <label className="label">Fraction of rows to keep: {(fraction * 100).toFixed(0)}%</label>
        <input
          type="range"
          min="0.05"
          max="1"
          step="0.05"
          value={fraction}
          onChange={(e) => setFraction(Number(e.target.value))}
          className="w-full max-w-md accent-brand-600"
        />
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Random sampling" subtitle="Every row has an equal chance of selection">
          <button className="btn-primary" onClick={handleRandom}>Take random sample</button>
        </Card>
        <Card title="Stratified sampling" subtitle="Preserve category proportions">
          <div className="flex gap-2">
            <select className="select" value={strataCol || categorical[0] || ''} onChange={(e) => setStrataCol(e.target.value)}>
              {categorical.length === 0 && <option value="">No categorical columns</option>}
              {categorical.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <button className="btn-primary shrink-0" onClick={handleStratified} disabled={categorical.length === 0}>
              Sample
            </button>
          </div>
        </Card>
      </div>

      {sample && (
        <Card
          title="Sample preview"
          subtitle={`${sample.length} rows`}
          actions={<button className="btn-primary" onClick={applySample}>Use as working dataset</button>}
        >
          <DataTable data={sample} columns={getColumns(sample)} maxRows={10} />
        </Card>
      )}
    </div>
  );
}
