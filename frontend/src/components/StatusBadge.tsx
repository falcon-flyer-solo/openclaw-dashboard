const colors: Record<string, { dot: string; bg: string }> = {
  active:    { dot: "bg-emerald-400 light:bg-emerald-600", bg: "bg-emerald-400/10 text-emerald-400 light:bg-emerald-600/10 light:text-emerald-600" },
  paused:    { dot: "bg-amber-400 light:bg-amber-600",     bg: "bg-amber-400/10 text-amber-400 light:bg-amber-600/10 light:text-amber-600" },
  draft:     { dot: "bg-slate-400 light:bg-slate-500",     bg: "bg-slate-400/10 text-slate-400 light:bg-slate-500/10 light:text-slate-500" },
  retired:   { dot: "bg-red-400 light:bg-red-600",         bg: "bg-red-400/10 text-red-400 light:bg-red-600/10 light:text-red-600" },
  open:      { dot: "bg-cyan-400 light:bg-cyan-600",       bg: "bg-cyan-400/10 text-cyan-400 light:bg-cyan-600/10 light:text-cyan-600" },
  closed:    { dot: "bg-slate-400 light:bg-slate-500",     bg: "bg-slate-400/10 text-slate-400 light:bg-slate-500/10 light:text-slate-500" },
  cancelled: { dot: "bg-red-400 light:bg-red-600",         bg: "bg-red-400/10 text-red-400 light:bg-red-600/10 light:text-red-600" },
  bullish:   { dot: "bg-emerald-400 light:bg-emerald-600", bg: "bg-emerald-400/10 text-emerald-400 light:bg-emerald-600/10 light:text-emerald-600" },
  bearish:   { dot: "bg-red-400 light:bg-red-600",         bg: "bg-red-400/10 text-red-400 light:bg-red-600/10 light:text-red-600" },
  neutral:   { dot: "bg-amber-400 light:bg-amber-600",     bg: "bg-amber-400/10 text-amber-400 light:bg-amber-600/10 light:text-amber-600" },
};

const fallback = { dot: "bg-slate-400 light:bg-slate-500", bg: "bg-slate-400/10 text-slate-400 light:bg-slate-500/10 light:text-slate-500" };

export default function StatusBadge({ status }: { status: string }) {
  const c = colors[status.toLowerCase()] ?? fallback;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-medium rounded-full ${c.bg}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
      {status}
    </span>
  );
}
