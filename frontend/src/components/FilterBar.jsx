import { X } from "lucide-react";

export default function FilterBar({ activeCount, onClear, children }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      {children}
      {activeCount > 0 && (
        <button
          type="button"
          onClick={onClear}
          className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700"
        >
          <X size={14} />
          Clear filters
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-200 px-1 text-xs font-semibold text-slate-600">
            {activeCount}
          </span>
        </button>
      )}
    </div>
  );
}
