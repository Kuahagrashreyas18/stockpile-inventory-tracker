import { Loader2 } from "lucide-react";

export default function Spinner({ label = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-slate-400">
      <Loader2 className="animate-spin" size={24} />
      <p className="text-sm">{label}</p>
    </div>
  );
}
