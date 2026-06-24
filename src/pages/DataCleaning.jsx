import { useState, useMemo } from 'react';
import Card from '../components/Card.jsx';
import Alert from '../components/Alert.jsx';
import NoData from '../components/NoData.jsx';
import DataTable from '../components/DataTable.jsx';
import { useData } from '../context/DataContext.jsx';
import {
  duplicateCount,
  removeDuplicates,
  classifyColumns,
  missingCounts,
} from '../utils/dataUtils.js';
import {
  fillMissing,
  standardizeGender,
  standardizeCategory,
} from '../utils/cleaningUtils.js';

const METHODS = [
  { value: 'mean', label: 'Mean (numeric)' },
  { value: 'median', label: 'Median (numeric)' },
  { value: 'mode', label: 'Mode (most frequent)' },
  { value: 'ffill', label: 'Forward fill' },
  { value: 'imputer', label: 'Simple imputer (mean / mode)' },
];

export default function DataCleaning() {
  const { data, hasData, columns, updateData } = useData();
  const [message, setMessage] = useState(null);
  const [fillCol, setFillCol] = useState('');
  const [method, setMethod] = useState('mean');
  const [genderCol, setGenderCol] = useState('');
  const [catCol, setCatCol] = useState('');
  // Snapshot of missing counts before the last fill operation.
  const [beforeAfter, setBeforeAfter] = useState(null);

  const { categorical } = useMemo(
    () => (hasData ? classifyColumns(data) : { categorical: [] }),
    [data, hasData]
  );

  if (!hasData) return <NoData />;

  const dupes = duplicateCount(data);
  const missing = missingCounts(data);

  function notify(type, text) {
    setMessage({ type, text });
  }

  function handleRemoveDuplicates() {
    const before = data.length;
    const cleaned = removeDuplicates(data);
    updateData(cleaned);
    notify('success', `Removed ${before - cleaned.length} duplicate row(s).`);
  }

  function handleFill() {
    const col = fillCol || columns[0];
    const beforeCount = missingCounts(data)[col];
    const cleaned = fillMissing(data, col, method);
    const afterCount = missingCounts(cleaned)[col];
    updateData(cleaned);
    setBeforeAfter({ col, before: beforeCount, after: afterCount, method });
    notify('success', `Filled "${col}" using ${method}. Missing: ${beforeCount} → ${afterCount}.`);
  }

  function handleStandardizeGender() {
    const col = genderCol || categorical[0];
    if (!col) return notify('error', 'No categorical column available.');
    const cleaned = standardizeGender(data, col);
    updateData(cleaned);
    notify('success', `Standardized gender values in "${col}" to Male / Female.`);
  }

  function handleStandardizeCategory() {
    const col = catCol || categorical[0];
    if (!col) return notify('error', 'No categorical column available.');
    const cleaned = standardizeCategory(data, col);
    updateData(cleaned);
    notify('success', `Trimmed & title-cased values in "${col}".`);
  }

  return (
    <div className="space-y-6">
      {message && <Alert type={message.type}>{message.text}</Alert>}

      <Card title="Duplicate rows" subtitle={`${dupes} exact duplicate row(s) found`}>
        <button className="btn-primary" onClick={handleRemoveDuplicates} disabled={dupes === 0}>
          Remove duplicate rows
        </button>
      </Card>

      <Card title="Missing value handling" subtitle="Select a column and an imputation method">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="label">Column</label>
            <select className="select" value={fillCol || columns[0]} onChange={(e) => setFillCol(e.target.value)}>
              {columns.map((c) => (
                <option key={c} value={c}>
                  {c} ({missing[c]} missing)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Method</label>
            <select className="select" value={method} onChange={(e) => setMethod(e.target.value)}>
              {METHODS.map((m) => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button className="btn-primary w-full" onClick={handleFill}>
              Apply imputation
            </button>
          </div>
        </div>

        {beforeAfter && (
          <div className="mt-4 rounded-lg bg-gray-50 p-4 text-sm">
            <p className="font-medium text-gray-700">Before / after — {beforeAfter.col}</p>
            <div className="mt-2 flex gap-6">
              <span>Missing before: <strong className="text-red-600">{beforeAfter.before}</strong></span>
              <span>Missing after: <strong className="text-green-600">{beforeAfter.after}</strong></span>
            </div>
          </div>
        )}
      </Card>

      <Card title="Fix inconsistent categories">
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label className="label">Gender standardization</label>
            <p className="mb-2 text-xs text-gray-500">
              Converts M / m / male → <strong>Male</strong>, F / f / female → <strong>Female</strong>.
            </p>
            <div className="flex gap-2">
              <select className="select" value={genderCol || categorical[0] || ''} onChange={(e) => setGenderCol(e.target.value)}>
                {categorical.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <button className="btn-secondary shrink-0" onClick={handleStandardizeGender}>
                Standardize
              </button>
            </div>
          </div>

          <div>
            <label className="label">Trim & title-case text</label>
            <p className="mb-2 text-xs text-gray-500">
              Fixes stray spacing and casing (e.g. " new york " → "New York").
            </p>
            <div className="flex gap-2">
              <select className="select" value={catCol || categorical[0] || ''} onChange={(e) => setCatCol(e.target.value)}>
                {categorical.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <button className="btn-secondary shrink-0" onClick={handleStandardizeCategory}>
                Clean text
              </button>
            </div>
          </div>
        </div>
      </Card>

      <Card title="Current data preview">
        <DataTable data={data} columns={columns} maxRows={10} />
      </Card>
    </div>
  );
}
