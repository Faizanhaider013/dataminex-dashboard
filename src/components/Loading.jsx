import { Loader2 } from 'lucide-react';

// Small inline spinner with an optional label, shown during heavy computations.
export default function Loading({ label = 'Working...' }) {
  return (
    <div className="flex items-center gap-2 text-sm text-gray-500">
      <Loader2 size={16} className="animate-spin" />
      <span>{label}</span>
    </div>
  );
}
