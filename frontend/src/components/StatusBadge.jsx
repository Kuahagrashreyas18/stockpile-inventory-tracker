const STATUS_STYLES = {
  PENDING: "bg-amber-50 text-amber-700 ring-amber-600/20",
  IN_TRANSIT: "bg-blue-50 text-blue-700 ring-blue-600/20",
  DELIVERED: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
};

const STATUS_LABELS = {
  PENDING: "Pending",
  IN_TRANSIT: "In Transit",
  DELIVERED: "Delivered",
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
        STATUS_STYLES[status] || "bg-slate-50 text-slate-600 ring-slate-500/20"
      }`}
    >
      {STATUS_LABELS[status] || status}
    </span>
  );
}
