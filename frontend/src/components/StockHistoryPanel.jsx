import { useEffect, useState } from "react";
import { X, History, ArrowRight } from "lucide-react";
import Spinner from "./Spinner";
import EmptyState from "./EmptyState";
import { itemService } from "../services/itemService";

const dateTimeFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export default function StockHistoryPanel({ item, onClose }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!item) return;
    setLoading(true);
    itemService
      .getHistory(item.id)
      .then(setHistory)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative flex h-full w-full max-w-md flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Stock History</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {item.name} &middot; {item.sku}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-600"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {loading ? (
            <Spinner label="Loading history..." />
          ) : error ? (
            <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
          ) : history.length === 0 ? (
            <EmptyState
              icon={History}
              title="No stock changes yet"
              description="Quantity adjustments and shipments will appear here."
            />
          ) : (
            <ul className="space-y-3">
              {history.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-lg border border-slate-100 bg-slate-50/60 px-4 py-3"
                >
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-900">
                    <span>{entry.previousQuantity}</span>
                    <ArrowRight size={13} className="text-slate-400" />
                    <span>{entry.newQuantity}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{entry.changeReason}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {dateTimeFormat.format(new Date(entry.timestamp))}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
