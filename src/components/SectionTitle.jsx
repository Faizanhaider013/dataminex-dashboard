// Small heading used to introduce a section or a chart inside a card.
// Optionally shows an icon and a short explanation line beneath the title.
export default function SectionTitle({ title, description, icon: Icon }) {
  return (
    <div className="mb-4 flex items-start gap-3">
      {Icon && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
          <Icon size={16} />
        </div>
      )}
      <div>
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
      </div>
    </div>
  );
}
