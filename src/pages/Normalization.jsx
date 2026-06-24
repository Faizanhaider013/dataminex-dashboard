import { useState, useMemo } from 'react';
import Card from '../components/Card.jsx';
import Alert from '../components/Alert.jsx';
import NoData from '../components/NoData.jsx';
import DataTable from '../components/DataTable.jsx';
import { useData } from '../context/DataContext.jsx';
import { classifyColumns, getColumns } from '../utils/dataUtils.js';
import { minMaxScale, zScoreStandardize, labelEncode, oneHotEncode } from '../utils/cleaningUtils.js';

export default function Normalization() {
  const { data, hasData, updateData } = useData();
  const { numeric, categorical } = useMemo(
    () => (hasData ? classifyColumns(data) : { numeric: [], categorical: [] }),
    [data, hasData]
  );
  const [method, setMethod] = useState('minmax');
  const [col, setCol] = useState('');
  const [message, setMessage] = useState(null);
  const [preview, setPreview] = useState(null);

  if (!hasData) return <NoData />;

  // Which columns make sense for the chosen method?
  const isScaling = method === 'minmax' || method === 'zscore';
  const eligible = isScaling ? numeric : categorical;
  const selected = col && eligible.includes(col) ? col : eligible[0];

  function handleApply() {
    if (!selected) {
      setMessage({ type: 'error', text: 'No suitable column for this method.' });
      return;
    }
    let result;
    let info = '';
    if (method === 'minmax') {
      result = minMaxScale(data, selected);
      info = `Min-Max scaled "${selected}" to [0, 1].`;
    } else if (method === 'zscore') {
      result = zScoreStandardize(data, selected);
      info = `Z-score standardized "${selected}" (mean 0, std 1).`;
    } else if (method === 'label') {
      const out = labelEncode(data, selected);
      result = out.rows;
      info = `Label-encoded "${selected}": ${Object.keys(out.mapping).length} categories → integers.`;
    } else if (method === 'onehot') {
      const out = oneHotEncode(data, selected);
      result = out.rows;
      info = `One-hot encoded "${selected}" into ${out.categories.length} new columns.`;
    }
    updateData(result);
    setPreview(result);
    setMessage({ type: 'success', text: info });
  }

  return (
    <div className="space-y-6">
      {message && <Alert type={message.type}>{message.text}</Alert>}

      <Card title="Transform a column">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="label">Method</label>
            <select className="select" value={method} onChange={(e) => { setMethod(e.target.value); setCol(''); }}>
              <option value="minmax">Min-Max scaling (numeric)</option>
              <option value="zscore">Z-score standardization (numeric)</option>
              <option value="label">Label encoding (categorical)</option>
              <option value="onehot">One-Hot encoding (categorical)</option>
            </select>
          </div>
          <div>
            <label className="label">Column</label>
            <select className="select" value={selected || ''} onChange={(e) => setCol(e.target.value)}>
              {eligible.length === 0 && <option value="">No eligible columns</option>}
              {eligible.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button className="btn-primary w-full" onClick={handleApply} disabled={!selected}>
              Apply transform
            </button>
          </div>
        </div>
        <p className="mt-3 text-xs text-gray-500">
          {isScaling
            ? 'Scaling methods apply to numeric columns.'
            : 'Encoding methods apply to categorical columns. One-hot replaces the column with binary indicator columns.'}
        </p>
      </Card>

      {preview && (
        <Card title="Transformed preview" subtitle="First 10 rows after the transform">
          <DataTable data={preview} columns={getColumns(preview)} maxRows={10} />
        </Card>
      )}
    </div>
  );
}
