// Titled container used to group controls and results on each page.
// Rounded-2xl, soft shadow, optional icon + actions for a clean SaaS look.
export default function Card({ title, subtitle, icon: Icon, children, actions, className = '' }) {
  return (
    <section className={`card hover:shadow-card-hover ${className}`}>
      {(title || actions) && (
        <div className="mb-5 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            {Icon && (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Icon size={18} />
              </div>
            )}
            <div>
              {title && <h2 className="text-base font-semibold text-slate-900">{title}</h2>}
              {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="shrink-0">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
