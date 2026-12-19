const TONES = {
  blue: 'bg-blue-50 text-blue-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  rose: 'bg-rose-50 text-rose-600',
  amber: 'bg-amber-50 text-amber-600',
  violet: 'bg-violet-50 text-violet-600',
  slate: 'bg-slate-100 text-slate-700',
};

const StatCard = ({ label, value, subtitle, icon: Icon, tone = 'slate' }) => (
  <div className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-slate-300">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
          {label}
        </p>
        <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
          {value}
        </p>
      </div>
      {Icon && (
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${TONES[tone] || TONES.slate}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      )}
    </div>
    {subtitle && <p className="mt-3 text-xs text-slate-500">{subtitle}</p>}
  </div>
);

export default StatCard;
