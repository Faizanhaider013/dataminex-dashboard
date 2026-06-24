import { NavLink } from 'react-router-dom';
import {
  Upload,
  Search,
  Brush,
  AlertOctagon,
  SlidersHorizontal,
  BarChart3,
  Combine,
  Grid3x3,
  Layers,
  Shuffle,
  Type,
  Database,
  X,
} from 'lucide-react';

// Navigation items. Order matches the recommended analysis workflow.
export const NAV_ITEMS = [
  { to: '/', label: 'Upload Dataset', Icon: Upload, end: true },
  { to: '/exploration', label: 'Data Exploration', Icon: Search },
  { to: '/cleaning', label: 'Data Cleaning', Icon: Brush },
  { to: '/outliers', label: 'Outlier Detection', Icon: AlertOctagon },
  { to: '/normalization', label: 'Normalization & Encoding', Icon: SlidersHorizontal },
  { to: '/visualization', label: 'Data Visualization', Icon: BarChart3 },
  { to: '/integration', label: 'Data Integration', Icon: Combine },
  { to: '/chi-square', label: 'Chi-Square Analysis', Icon: Grid3x3 },
  { to: '/pca', label: 'PCA & Data Reduction', Icon: Layers },
  { to: '/sampling', label: 'Sampling', Icon: Shuffle },
  { to: '/text', label: 'Text Cleaning & Word Cloud', Icon: Type },
];

// Shared inner content so we can reuse it for both the fixed desktop sidebar
// and the slide-in mobile drawer.
function SidebarContent({ onNavigate }) {
  return (
    <div className="flex h-full flex-col">
      {/* Brand / logo block */}
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-grape-600 text-white shadow-lg">
          <Database size={20} />
        </div>
        <div>
          <p className="text-base font-bold leading-tight tracking-tight text-white">DataMineX</p>
          <p className="text-xs text-slate-400">Data Mining Lab Dashboard</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={18}
                  className={isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}
                />
                <span className="truncate">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/10 px-5 py-4">
        <div className="flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2.5">
          <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-accent-500" />
          <p className="text-xs text-slate-400">Runs 100% in your browser</p>
        </div>
      </div>
    </div>
  );
}

// Desktop sidebar (fixed) + mobile drawer (controlled by `open`/`onClose`).
export default function Sidebar({ open = false, onClose }) {
  return (
    <>
      {/* Fixed desktop sidebar */}
      <aside className="hidden w-72 shrink-0 bg-sidebar md:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile slide-in drawer */}
      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <div className="absolute left-0 top-0 h-full w-72 bg-sidebar shadow-2xl">
            <button
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              onClick={onClose}
              aria-label="Close menu"
            >
              <X size={20} />
            </button>
            <SidebarContent onNavigate={onClose} />
          </div>
        </div>
      )}
    </>
  );
}
