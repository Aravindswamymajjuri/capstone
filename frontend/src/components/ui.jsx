// Shared UI primitives. Restyled around the pine/marigold civic system.
export const Card = ({ children, className = '' }) => (
  <div className={`rounded-xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(20,38,30,0.04),0_8px_24px_-12px_rgba(20,38,30,0.12)] ${className}`}>
    {children}
  </div>
);

const VARIANTS = {
  primary: 'bg-brand-700 text-white hover:bg-brand-800 focus-visible:outline-brand-700',
  accent: 'bg-accent-400 text-ink hover:bg-accent-500 focus-visible:outline-accent-500',
  ghost: 'bg-transparent text-brand-700 hover:bg-brand-50',
  danger: 'bg-red-600 text-white hover:bg-red-700',
};

export const Button = ({ variant = 'primary', className = '', ...p }) => (
  <button
    className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${VARIANTS[variant]} ${className}`}
    {...p}
  />
);

const fieldClasses =
  'w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20';

export const Input = ({ className = '', ...p }) => <input className={`${fieldClasses} ${className}`} {...p} />;

export const Textarea = ({ className = '', ...p }) => <textarea className={`${fieldClasses} ${className}`} {...p} />;

export const Select = ({ className = '', children, ...p }) => (
  <select className={`${fieldClasses} appearance-none bg-[length:1rem] bg-[right_0.6rem_center] bg-no-repeat pr-9 ${className}`}
    style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%236b7280' stroke-width='2' viewBox='0 0 24 24'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")" }}
    {...p}>
    {children}
  </select>
);

// Label + control wrapper for tidy forms.
export const Field = ({ label, children, className = '' }) => (
  <label className={`block ${className}`}>
    {label && <span className="mb-1 block text-xs font-medium text-gray-500">{label}</span>}
    {children}
  </label>
);

// Consistent table shell — pages supply <tr>/<td> rows in children.
export const Table = ({ columns, children, className = '' }) => (
  <div className={`overflow-x-auto ${className}`}>
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-gray-400">
          {columns.map((c) => <th key={c} className="px-3 py-2 font-medium">{c}</th>)}
        </tr>
      </thead>
      <tbody className="divide-y divide-line">{children}</tbody>
    </table>
  </div>
);

export const Badge = ({ children, color = 'gray' }) => {
  const colors = {
    gray: 'bg-gray-100 text-gray-600',
    green: 'bg-brand-100 text-brand-800',
    amber: 'bg-accent-100 text-accent-700',
    red: 'bg-red-100 text-red-700',
    blue: 'bg-sky-100 text-sky-700',
  };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[color]}`}>{children}</span>;
};

export const statusColor = (s) =>
  ({ submitted: 'blue', under_review: 'amber', forwarded: 'amber', approved: 'green', rejected: 'red' }[s] || 'gray');

// Page heading with optional eyebrow + right-aligned actions.
export const PageHeader = ({ eyebrow, title, subtitle, children }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      {eyebrow && <p className="text-xs font-semibold uppercase tracking-widest text-accent-600">{eyebrow}</p>}
      <h1 className="font-display text-2xl font-semibold text-brand-900">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
    </div>
    {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
  </div>
);

// Stat tile with an icon chip, big number, and optional trend/hint.
export const StatCard = ({ icon, label, value, hint, accent = false }) => (
  <Card className="flex items-center gap-4">
    <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${accent ? 'bg-accent-100 text-accent-700' : 'bg-brand-100 text-brand-700'}`}>
      {icon}
    </div>
    <div className="min-w-0">
      <div className="font-display text-2xl font-semibold leading-none text-brand-900">{value ?? '—'}</div>
      <div className="mt-1 truncate text-sm text-gray-500">{label}</div>
      {hint && <div className="text-xs text-gray-400">{hint}</div>}
    </div>
  </Card>
);

export const EmptyState = ({ icon, title, hint, children }) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-white/60 px-6 py-12 text-center">
    {icon && <div className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-400">{icon}</div>}
    <p className="font-medium text-brand-900">{title}</p>
    {hint && <p className="mt-1 max-w-sm text-sm text-gray-500">{hint}</p>}
    {children && <div className="mt-4">{children}</div>}
  </div>
);

export const Loading = ({ label = 'Loading…' }) => (
  <div className="flex items-center justify-center gap-2 py-12 text-sm text-gray-400">
    <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" />
    {label}
  </div>
);

export const SectionTitle = ({ children, className = '' }) => (
  <h2 className={`font-display text-lg font-semibold text-brand-900 ${className}`}>{children}</h2>
);
