// Metric tile: icon, label, value and optional helper text.
// `accent` controls the icon chip color. All props except label/value optional,
// so older call sites (label + value + accent) keep working.
const ACCENTS = {
  brand: { chip: 'bg-brand-50 text-brand-600', value: 'text-slate-900' },
  accent: { chip: 'bg-accent-500/10 text-accent-600', value: 'text-slate-900' },
  grape: { chip: 'bg-grape-500/10 text-grape-600', value: 'text-slate-900' },
  green: { chip: 'bg-emerald-50 text-emerald-600', value: 'text-slate-900' },
  amber: { chip: 'bg-amber-50 text-amber-600', value: 'text-slate-900' },
  red: { chip: 'bg-red-50 text-red-600', value: 'text-slate-900' },
};

export default function StatCard({ label, value, helper, icon: Icon, accent = 'brand' }) {
  const theme = ACCENTS[accent] || ACCENTS.brand;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition-shadow duration-200 hover:shadow-card-hover">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
        {Icon && (
          <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${theme.chip}`}>
            <Icon size={16} />
          </div>
        )}
      </div>
      <p className={`mt-3 text-2xl font-bold tracking-tight ${theme.value}`}>{value}</p>
      {helper && <p className="mt-1 text-xs text-slate-400">{helper}</p>}
    </div>
  );
}
