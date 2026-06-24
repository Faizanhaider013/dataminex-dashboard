import { isMissing } from '../utils/dataUtils.js';

// Render an array of row objects as a clean, scrollable table with a sticky
// header and alternating row backgrounds. `maxRows` caps displayed rows.
export default function DataTable({ data, columns, maxRows = 10 }) {
  if (!data || data.length === 0) {
    return <p className="text-sm text-slate-500">No data to display.</p>;
  }
  const cols = columns && columns.length ? columns : Object.keys(data[0]);
  const rows = data.slice(0, maxRows);

  // Format a cell value for display, marking missing values clearly.
  const fmt = (v) => {
    if (isMissing(v)) return <span className="italic text-slate-300">null</span>;
    if (typeof v === 'number') return Number.isInteger(v) ? v : v.toFixed(4);
    return String(v);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      <div className="max-h-[28rem] overflow-auto">
        <table className="min-w-full border-collapse text-sm">
          <thead className="sticky top-0 z-10">
            <tr>
              {cols.map((c) => (
                <th
                  key={c}
                  className="whitespace-nowrap border-b border-slate-200 bg-slate-50 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600"
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={i}
                className={`transition-colors hover:bg-brand-50/40 ${
                  i % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'
                }`}
              >
                {cols.map((c) => (
                  <td key={c} className="whitespace-nowrap px-4 py-2.5 text-slate-700">
                    {fmt(row[c])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.length > maxRows && (
        <p className="border-t border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-500">
          Showing {maxRows} of {data.length.toLocaleString()} rows.
        </p>
      )}
    </div>
  );
}
