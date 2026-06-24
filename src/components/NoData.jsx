import { useNavigate } from 'react-router-dom';
import { Inbox, Upload } from 'lucide-react';

// Professional empty-state shown on analysis pages when no dataset is loaded.
// Accepts optional overrides so it can be reused as a generic EmptyState.
export default function NoData({
  icon: Icon = Inbox,
  title = 'No dataset loaded',
  message = 'Upload a CSV file first to unlock data exploration, cleaning and analysis tools.',
  actionLabel = 'Go to Upload',
  onAction,
}) {
  const navigate = useNavigate();
  const handleClick = onAction || (() => navigate('/'));

  return (
    <div className="card flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400">
        <Icon size={30} />
      </div>
      <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-slate-500">{message}</p>
      <button className="btn-primary mt-5" onClick={handleClick}>
        <Upload size={16} />
        {actionLabel}
      </button>
    </div>
  );
}
