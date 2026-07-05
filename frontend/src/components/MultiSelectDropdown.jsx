import { useEffect, useRef, useState } from "react";
import { ChevronDown, Check } from "lucide-react";

export default function MultiSelectDropdown({ label, options, selected, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleOption = (value) => {
    if (selected.includes(value)) {
      onChange(selected.filter((v) => v !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  const displayLabel =
    selected.length === 0
      ? label
      : selected.length === 1
        ? options.find((o) => o.value === selected[0])?.label
        : `${selected.length} selected`;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={[
          "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors",
          selected.length > 0
            ? "border-accent-200 bg-accent-50 text-accent-700"
            : "border-slate-200 text-slate-600 hover:bg-slate-50",
        ].join(" ")}
      >
        {displayLabel}
        <ChevronDown size={14} />
      </button>

      {open && (
        <div className="absolute z-20 mt-1.5 w-44 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
          {options.map((option) => {
            const isSelected = selected.includes(option.value);
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => toggleOption(option.value)}
                className="flex w-full items-center justify-between px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
              >
                {option.label}
                {isSelected && <Check size={14} className="text-accent-600" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
