import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, RotateCcw } from "lucide-react";
import Spinner from "../components/Spinner";
import EmptyState from "../components/EmptyState";
import StockBadge from "../components/StockBadge";
import { useAuth } from "../context/AuthContext";
import { alertService } from "../services/alertService";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export default function Alerts() {
  const { isAdmin } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reorderingId, setReorderingId] = useState(null);

  const loadAlerts = () => {
    setLoading(true);
    return alertService
      .getLowStock()
      .then(setItems)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const handleReorder = async (item) => {
    setReorderingId(item.id);
    try {
      await alertService.reorder(item.id);
      await loadAlerts();
    } catch (err) {
      setError(err.message);
    } finally {
      setReorderingId(null);
    }
  };

  const outOfStockCount = items.filter((item) => item.outOfStock).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">Alerts</h1>
        <p className="mt-1 text-sm text-slate-500">
          Items running low or out of stock across all warehouses.
        </p>
      </div>

      {!loading && items.length > 0 && (
        <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-sm">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
            <span className="text-slate-600">{outOfStockCount} out of stock</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
            <span className="text-slate-600">{items.length - outOfStockCount} low stock</span>
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <Spinner label="Loading alerts..." />
        ) : error ? (
          <div className="px-4 py-6 text-sm text-red-700">{error}</div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="All stocked up"
            description="No items are currently low on stock."
          />
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Category</th>
                <th className="px-5 py-3 font-medium">SKU</th>
                <th className="px-5 py-3 font-medium">Quantity</th>
                <th className="px-5 py-3 font-medium">Location</th>
                <th className="px-5 py-3 font-medium">Status</th>
                {isAdmin && <th className="px-5 py-3 font-medium text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-slate-50/60">
                  <td className="px-5 py-3.5 font-medium text-slate-900">{item.name}</td>
                  <td className="px-5 py-3.5 text-slate-600">{item.category}</td>
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{item.sku}</td>
                  <td className="px-5 py-3.5">
                    {item.outOfStock ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-600/20">
                        <AlertTriangle size={11} />
                        Out of stock
                      </span>
                    ) : (
                      <StockBadge quantity={item.quantity} lowStock={item.lowStock} />
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">{item.warehouseLocation}</td>
                  <td className="px-5 py-3.5">
                    {item.reordered ? (
                      <span className="text-xs text-slate-400">
                        Reordered {dateFormat.format(new Date(item.reorderedAt))}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">Not reordered</span>
                    )}
                  </td>
                  {isAdmin && (
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleReorder(item)}
                        disabled={reorderingId === item.id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-60"
                      >
                        <RotateCcw size={12} />
                        {reorderingId === item.id ? "Marking..." : "Mark as Reordered"}
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
