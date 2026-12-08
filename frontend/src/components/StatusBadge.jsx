const STATUS_CONFIG = {
  booked: {
    label: 'Booked',
    classes: 'bg-blue-50 text-blue-700 border-blue-200',
    dot: 'bg-blue-600',
  },
  'in-transit': {
    label: 'In Transit',
    classes: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-[#F59E0B]',
  },
  'out-for-delivery': {
    label: 'Out for Delivery',
    classes: 'bg-purple-50 text-purple-700 border-purple-200',
    dot: 'bg-purple-600',
  },
  delivered: {
    label: 'Delivered',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-[#16A34A]',
  },
  cancelled: {
    label: 'Cancelled',
    classes: 'bg-slate-100 text-slate-600 border-slate-200',
    dot: 'bg-slate-400',
  },
};

export const StatusBadge = ({ status }) => {
  const config = STATUS_CONFIG[status] || {
    label: status || 'Unknown',
    classes: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${config.classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
};

export default StatusBadge;
