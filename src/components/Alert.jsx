import { CheckCircle2, AlertTriangle, Info, XCircle } from 'lucide-react';

// Reusable inline message card for success / error / warning / info states.
const STYLES = {
  success: { box: 'border-emerald-200 bg-emerald-50 text-emerald-800', icon: 'text-emerald-500', Icon: CheckCircle2 },
  error: { box: 'border-red-200 bg-red-50 text-red-800', icon: 'text-red-500', Icon: XCircle },
  warning: { box: 'border-amber-200 bg-amber-50 text-amber-800', icon: 'text-amber-500', Icon: AlertTriangle },
  info: { box: 'border-brand-200 bg-brand-50 text-brand-800', icon: 'text-brand-500', Icon: Info },
};

export default function Alert({ type = 'info', children }) {
  if (!children) return null;
  const { box, icon, Icon } = STYLES[type] || STYLES.info;
  return (
    <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-sm ${box}`}>
      <Icon size={18} className={`mt-0.5 shrink-0 ${icon}`} />
      <div className="leading-relaxed">{children}</div>
    </div>
  );
}
