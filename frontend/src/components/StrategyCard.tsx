import type { Strategy } from "../types";
import StatusBadge from "./StatusBadge";

const borderByStatus: Record<string, string> = {
  active: "border-l-gain",
  paused: "border-l-warn",
  draft: "border-l-t4",
  retired: "border-l-loss",
};

export default function StrategyCard({ data }: { data: Strategy }) {
  const leftBorder = borderByStatus[data.status.toLowerCase()] ?? "border-l-t4";

  return (
    <div className={`bg-card rounded-lg border border-edge border-l-2 ${leftBorder} p-5`}>
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <h3 className="font-medium text-t1">{data.name}</h3>
        <StatusBadge status={data.status} />
        <span
          className={`ml-auto text-[11px] font-medium px-2 py-0.5 rounded-full ${
            data.watch_enabled
              ? "bg-gain/10 text-gain"
              : "bg-tint-active text-t4"
          }`}
        >
          {data.watch_enabled ? "watching" : "idle"}
        </span>
      </div>

      {/* Chips */}
      <div className="flex gap-2 mb-3">
        {data.ticker && (
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-tint-active text-t2 num">
            {data.ticker}
          </span>
        )}
        {data.timeframe && (
          <span className="text-[11px] px-2 py-0.5 rounded-md bg-tint-active text-t3">
            {data.timeframe}
          </span>
        )}
      </div>

      {/* Card text */}
      {data.card && (
        <p className="text-sm text-t3 mb-4 leading-relaxed">{data.card}</p>
      )}

      {/* Conditions */}
      {data.conditions.length > 0 && (
        <div>
          <p className="text-[11px] text-t4 uppercase tracking-wider mb-2 font-medium">
            Signal Conditions
          </p>
          <ul className="space-y-1">
            {data.conditions.map((c, i) => (
              <li key={i} className="text-xs text-t3 num">
                {c.indicator}
                {c.timeframe ? ` (${c.timeframe})` : ""} {c.operator} {String(c.value)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
