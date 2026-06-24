import { useState } from 'react';
import Papa from 'papaparse';
import { UploadCloud } from 'lucide-react';
import Card from '../components/Card.jsx';
import Alert from '../components/Alert.jsx';
import NoData from '../components/NoData.jsx';
import DataTable from '../components/DataTable.jsx';
import { useData } from '../context/DataContext.jsx';
import { coerceNumericColumns, getColumns } from '../utils/dataUtils.js';
import { mergeDatasets } from '../utils/cleaningUtils.js';

const MERGE_INFO = {
  inner: 'Inner merge: keep only rows whose key exists in BOTH datasets.',
  left: 'Left merge: keep all rows from the first dataset; fill missing right values with null.',
  right: 'Right merge: keep all rows from the second dataset; fill missing left values with null.',
  outer: 'Outer merge: keep all rows from both datasets, matching where possible.',
};

export default function DataIntegration() {
  const { data, hasData, columns, secondData, secondFileName, loadSecondDataset, updateData } = useData();
  const [message, setMessage] = useState(null);
  const [leftKey, setLeftKey] = useState('');
  const [rightKey, setRightKey] = useState('');
  const [type, setType] = useState('inner');
  const [merged, setMerged] = useState(null);

  if (!hasData) return <NoData />;

  const secondCols = getColumns(secondData);

  // Parse the second CSV in the browser.
  function handleSecondFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setMessage(null);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (!results.data?.length) {
          setMessage({ type: 'error', text: 'Second CSV is empty.' });
          return;
        }
        loadSecondDataset(coerceNumericColumns(results.data), file.name);
        setMerged(null);
        setMessage({ type: 'success', text: `Loaded second dataset "${file.name}".` });
      },
      error: (err) => setMessage({ type: 'error', text: err.message }),
    });
    e.target.value = '';
  }

  function handleMerge() {
    const lk = leftKey || columns[0];
    const rk = rightKey || secondCols[0];
    if (!secondData.length) {
      setMessage({ type: 'error', text: 'Upload a second dataset first.' });
      return;
    }
    const result = mergeDatasets(data, secondData, lk, rk, type);
    setMerged(result);
    setMessage({
      type: 'success',
      text: `${type} merge on ${lk} = ${rk} produced ${result.length} row(s).`,
    });
  }

  function applyMerge() {
    if (!merged) return;
    updateData(merged);
    setMessage({ type: 'success', text: 'Merged dataset is now the working dataset.' });
  }

  return (
    <div className="space-y-6">
      {message && <Alert type={message.type}>{message.text}</Alert>}

      <Card title="Upload second dataset" icon={UploadCloud}>
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/60 px-6 py-10 text-center transition-all duration-200 hover:border-brand-400 hover:bg-brand-50/50">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-500 to-brand-600 text-white shadow-lg shadow-brand-600/20">
            <UploadCloud size={26} />
          </div>
          <span className="text-sm font-semibold text-slate-700">Choose a second CSV file</span>
          <span className="mt-1 text-xs text-slate-500">Will be merged with your current dataset</span>
          {secondFileName && (
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              Loaded: {secondFileName} ({secondData.length} rows)
            </span>
          )}
          <input type="file" accept=".csv,text/csv" className="hidden" onChange={handleSecondFile} />
        </label>
      </Card>

      {secondData.length > 0 && (
        <Card title="Configure merge">
          <div className="grid gap-4 md:grid-cols-4">
            <div>
              <label className="label">Key in first dataset</label>
              <select className="select" value={leftKey || columns[0]} onChange={(e) => setLeftKey(e.target.value)}>
                {columns.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Key in second dataset</label>
              <select className="select" value={rightKey || secondCols[0]} onChange={(e) => setRightKey(e.target.value)}>
                {secondCols.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Merge type</label>
              <select className="select" value={type} onChange={(e) => setType(e.target.value)}>
                <option value="inner">Inner</option>
                <option value="left">Left</option>
                <option value="right">Right</option>
                <option value="outer">Outer</option>
              </select>
            </div>
            <div className="flex items-end">
              <button className="btn-primary w-full" onClick={handleMerge}>Run merge</button>
            </div>
          </div>
          <Alert type="info">{MERGE_INFO[type]}</Alert>
        </Card>
      )}

      {merged && (
        <Card
          title="Merged preview"
          subtitle={`${merged.length} rows`}
          actions={<button className="btn-primary" onClick={applyMerge}>Use as working dataset</button>}
        >
          <DataTable data={merged} columns={getColumns(merged)} maxRows={10} />
        </Card>
      )}
    </div>
  );
}
