import { STATUS_META } from '../constants/application';

const StatusBadge = ({ status, compact = false }) => {
  const meta = STATUS_META[status] || STATUS_META.Applied;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap ${meta.bg} ${meta.text} ${meta.border} ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {compact ? meta.shortLabel : meta.label}
    </span>
  );
};

export default StatusBadge;
