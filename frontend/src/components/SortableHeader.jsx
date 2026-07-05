import { ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";

export default function SortableHeader({ label, sortKey, sort, onSort, className = "" }) {
  const isActive = sort.field === sortKey;
  const Icon = isActive ? (sort.direction === "asc" ? ChevronUp : ChevronDown) : ChevronsUpDown;

  return (
    <th className={`px-5 py-3 font-medium ${className}`}>
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={[
          "inline-flex items-center gap-1 transition-colors",
          isActive ? "text-slate-700" : "text-slate-400 hover:text-slate-600",
        ].join(" ")}
      >
        {label}
        <Icon size={13} strokeWidth={2.25} />
      </button>
    </th>
  );
}
