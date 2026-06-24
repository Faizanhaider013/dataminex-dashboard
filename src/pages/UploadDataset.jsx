import { useState } from 'react';
import Papa from 'papaparse';
import {
  UploadCloud,
  FileSpreadsheet,
  Rows3,
  Columns3,
  CircleSlash,
  CopyX,
  CheckCircle2,
} from 'lucide-react';
import Card from '../components/Card.jsx';
import Alert from '../components/Alert.jsx';
import Loading from '../components/Loading.jsx';
import DataTable from '../components/DataTable.jsx';
import StatCard from '../components/StatCard.jsx';
import { useData } from '../context/DataContext.jsx';
import {
  coerceNumericColumns,
  getShape,
  getColumns,
  missingCounts,
  duplicateCount,
  inferType,
} from '../utils/dataUtils.js';
import { summaryStatistics } from '../utils/statsUtils.js';

const ROW_WARNING_LIMIT = 10000;

export default function UploadDataset() {
  const { data, hasData, fileName, loadDataset } = useData();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [warning, setWarning] = useState('');
  const [dragging, setDragging] = useState(false);

  // Parse a CSV file fully in the browser using PapaParse.
  function parseFile(file) {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setError('Please choose a .csv file.');
      return;
    }
    setError('');
    setSuccess('');
    setWarning('');
    setLoading(true);

    Papa.parse(file, {
      header: true, // first row becomes object keys
      skipEmptyLines: true,
      complete: (results) => {
        try {
          if (!results.data || results.data.length === 0) {
            throw new Error('The CSV appears to be empty.');
          }
          // Convert numeric-looking columns to real numbers.
          const typed = coerceNumericColumns(results.data);
          loadDataset(typed, file.name);

          if (typed.length > ROW_WARNING_LIMIT) {
            setWarning(
              `This dataset has ${typed.length.toLocaleString()} rows. Browser-side analysis may be slow above ${ROW_WARNING_LIMIT.toLocaleString()} rows.`
            );
          }
          setSuccess(`Loaded "${file.name}" successfully.`);
        } catch (err) {
          setError(err.message || 'Failed to read CSV.');
        } finally {
          setLoading(false);
        }
      },
      error: (err) => {
        setError(err.message || 'Failed to parse CSV.');
        setLoading(false);
      },
    });
  }

  function handleInput(e) {
    parseFile(e.target.files?.[0]);
    e.target.value = ''; // allow re-uploading the same file name
  }

  // Drag-and-drop handlers.
  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    parseFile(e.dataTransfer.files?.[0]);
  }

  const shape = getShape(data);
  const columns = getColumns(data);
  const missing = missingCounts(data);
  const totalMissing = Object.values(missing).reduce((a, b) => a + b, 0);
  const dupes = duplicateCount(data);
  const stats = summaryStatistics(data);

  return (
    <div className="space-y-6">
      {/* ----- Upload card ----- */}
      <Card>
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-all duration-200 ${
            dragging
              ? 'border-brand-500 bg-brand-50 scale-[1.01]'
              : 'border-slate-300 bg-slate-50/60 hover:border-brand-400 hover:bg-brand-50/50'
          }`}
        >
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-grape-600 text-white shadow-lg shadow-brand-600/20">
            <UploadCloud size={30} />
          </div>
          <p className="text-base font-semibold text-slate-800">
            Drag & drop your CSV here, or <span className="text-brand-600">browse</span>
          </p>
          <p className="mt-1 text-sm text-slate-500">Only .csv files · processed locally in your browser</p>

          <span className="btn-primary mt-5">
            <FileSpreadsheet size={16} />
            Choose CSV file
          </span>
          <input type="file" accept=".csv,text/csv" className="hidden" onChange={handleInput} />
        </label>

        {/* Uploaded file name pill */}
        {hasData && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
            <CheckCircle2 size={16} className="text-emerald-500" />
            <span className="font-medium">{fileName}</span>
            <span className="text-emerald-600">· {shape.rows.toLocaleString()} rows × {shape.cols} columns</span>
          </div>
        )}

        <div className="mt-4 space-y-3">
          {loading && <Loading label="Parsing CSV..." />}
          <Alert type="error">{error}</Alert>
          <Alert type="success">{success}</Alert>
          <Alert type="warning">{warning}</Alert>
        </div>
      </Card>

      {hasData && (
        <>
          {/* ----- Quick stats ----- */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="Rows" value={shape.rows.toLocaleString()} icon={Rows3} accent="brand" helper="Total records" />
            <StatCard label="Columns" value={shape.cols} icon={Columns3} accent="accent" helper="Total features" />
            <StatCard
              label="Missing values"
              value={totalMissing.toLocaleString()}
              icon={CircleSlash}
              accent="amber"
              helper="Across all cells"
            />
            <StatCard
              label="Duplicate rows"
              value={dupes}
              icon={CopyX}
              accent={dupes ? 'red' : 'green'}
              helper={dupes ? 'Consider removing' : 'No duplicates'}
            />
          </div>

          <Card title="First 10 rows" subtitle="Preview of the parsed dataset" icon={FileSpreadsheet}>
            <DataTable data={data} columns={columns} maxRows={10} />
          </Card>

          <Card title="Columns, data types & quality" icon={Columns3}>
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">Column</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">Type</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">Missing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {columns.map((col) => (
                    <tr key={col} className="hover:bg-brand-50/40">
                      <td className="px-4 py-2.5 font-medium text-slate-800">{col}</td>
                      <td className="px-4 py-2.5">
                        <span className="chip bg-brand-50 text-brand-700">{inferType(data, col)}</span>
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">{missing[col]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card title="Summary statistics" subtitle="Numeric columns only" icon={Rows3}>
            {stats.length === 0 ? (
              <p className="text-sm text-slate-500">No numeric columns detected.</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50">
                    <tr>
                      {['Column', 'Count', 'Mean', 'Std', 'Min', 'Q1', 'Median', 'Q3', 'Max'].map((h) => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {stats.map((s) => (
                      <tr key={s.column} className="hover:bg-brand-50/40">
                        <td className="px-4 py-2.5 font-medium text-slate-800">{s.column}</td>
                        <td className="px-4 py-2.5">{s.count}</td>
                        <td className="px-4 py-2.5">{s.mean}</td>
                        <td className="px-4 py-2.5">{s.std}</td>
                        <td className="px-4 py-2.5">{s.min}</td>
                        <td className="px-4 py-2.5">{s.q1}</td>
                        <td className="px-4 py-2.5">{s.median}</td>
                        <td className="px-4 py-2.5">{s.q3}</td>
                        <td className="px-4 py-2.5">{s.max}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
