import { useLocation } from 'react-router-dom';
import { Menu, RotateCcw, FileSpreadsheet, Table2 } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { getShape } from '../utils/dataUtils.js';
import { getPageMeta } from '../pageMeta.js';

// Sticky top header: mobile menu button, page title + description, a compact
// dataset status card and the reset button.
export default function Header({ onOpenMenu }) {
  const { hasData, fileName, data, resetData } = useData();
  const location = useLocation();
  const { title, description } = getPageMeta(location.pathname);
  const shape = getShape(data);

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-8">
        {/* Title block */}
        <div className="flex items-start gap-3">
          <button
            className="mt-0.5 rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            onClick={onOpenMenu}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">{title}</h1>
            {description && (
              <p className="mt-0.5 max-w-2xl text-sm text-slate-500">{description}</p>
            )}
          </div>
        </div>

        {/* Dataset status + reset */}
        <div className="flex items-center gap-3">
          <div
            className={`flex items-center gap-3 rounded-xl border px-3.5 py-2 ${
              hasData ? 'border-slate-200 bg-white shadow-sm' : 'border-dashed border-slate-300 bg-slate-50'
            }`}
          >
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                hasData ? 'bg-brand-50 text-brand-600' : 'bg-slate-100 text-slate-400'
              }`}
            >
              {hasData ? <FileSpreadsheet size={18} /> : <Table2 size={18} />}
            </div>
            {hasData ? (
              <div className="leading-tight">
                <p className="max-w-[160px] truncate text-sm font-semibold text-slate-800">{fileName}</p>
                <p className="text-xs text-slate-500">
                  {shape.rows.toLocaleString()} rows · {shape.cols} cols
                </p>
              </div>
            ) : (
              <div className="leading-tight">
                <p className="text-sm font-semibold text-slate-600">No dataset</p>
                <p className="text-xs text-slate-400">Upload a CSV to begin</p>
              </div>
            )}
          </div>

          <button
            className="btn-secondary"
            onClick={resetData}
            disabled={!hasData}
            title="Restore the original uploaded dataset"
          >
            <RotateCcw size={16} />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>
    </header>
  );
}
