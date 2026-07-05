export default function StockBadge({ quantity, lowStock }) {
  if (lowStock) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-600/20">
        {quantity} &middot; Low stock
      </span>
    );
  }
  return <span className="text-sm text-slate-700">{quantity}</span>;
}
