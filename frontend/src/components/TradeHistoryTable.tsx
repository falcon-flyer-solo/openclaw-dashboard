import { Fragment, useState } from "react";
import type { Trade } from "../types";
import { fetchTradeDetail } from "../api";
import StatusBadge from "./StatusBadge";

function fmt(n: number | null) {
  if (n == null) return "\u2014";
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function fmtDate(s: string | null) {
  if (!s) return "\u2014";
  return new Date(s).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

type Filter = "all" | "open" | "closed";

export default function TradeHistoryTable({
  data,
  filter,
  onFilterChange,
}: {
  data: Trade[];
  filter: Filter;
  onFilterChange: (f: Filter) => void;
}) {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [detail, setDetail] = useState<Trade | null>(null);

  const handleRowClick = async (id: number) => {
    if (expandedId === id) {
      setExpandedId(null);
      setDetail(null);
      return;
    }
    setExpandedId(id);
    try {
      const d = await fetchTradeDetail(id);
      setDetail(d);
    } catch {
      setDetail(null);
    }
  };

  const filters: Filter[] = ["all", "open", "closed"];

  return (
    <div className="bg-card rounded-lg border border-edge">
      {/* Filter buttons */}
      <div className="flex gap-2 px-4 py-3 border-b border-edge">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => onFilterChange(f)}
            className={`px-3 py-1 text-[11px] font-medium rounded-full transition-colors ${
              filter === f
                ? "bg-accent/10 text-accent"
                : "text-t4 hover:text-t2 hover:bg-tint"
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {data.length === 0 ? (
        <div className="p-6 text-t4 text-sm">No trades found.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-edge text-[11px] text-t4 uppercase tracking-wider">
                <th className="text-left px-4 py-3 font-medium">ID</th>
                <th className="text-left px-4 py-3 font-medium">Symbol</th>
                <th className="text-left px-4 py-3 font-medium">Side</th>
                <th className="text-right px-4 py-3 font-medium">Entry</th>
                <th className="text-right px-4 py-3 font-medium">Exit</th>
                <th className="text-right px-4 py-3 font-medium">P&L</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="text-left px-4 py-3 font-medium">Strategy</th>
                <th className="text-left px-4 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {data.map((t) => {
                const pnlColor =
                  t.pnl_dollars != null
                    ? t.pnl_dollars >= 0
                      ? "text-gain"
                      : "text-loss"
                    : "text-t4";
                const sign = t.pnl_dollars != null && t.pnl_dollars >= 0 ? "+" : "";
                const isExpanded = expandedId === t.id;

                return (
                  <Fragment key={t.id}>
                    <tr
                      onClick={() => handleRowClick(t.id)}
                      className={`border-b border-edge/50 cursor-pointer transition-colors ${
                        isExpanded ? "bg-tint-active" : "hover:bg-tint"
                      }`}
                    >
                      <td className="px-4 py-3 text-t4 num">#{t.id}</td>
                      <td className="px-4 py-3 font-medium text-t1">{t.symbol}</td>
                      <td className="px-4 py-3 text-t3">{t.side}</td>
                      <td className="px-4 py-3 text-right num text-t2">{fmt(t.entry_price)}</td>
                      <td className="px-4 py-3 text-right num text-t2">{fmt(t.exit_price)}</td>
                      <td className={`px-4 py-3 text-right num font-medium ${pnlColor}`}>
                        {t.pnl_dollars != null
                          ? `${sign}${fmt(t.pnl_dollars)} (${sign}${t.pnl_pct?.toFixed(1)}%)`
                          : "\u2014"}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={t.status} />
                      </td>
                      <td className="px-4 py-3 text-t4 text-xs">{t.strategy}</td>
                      <td className="px-4 py-3 text-t5 text-xs num">{fmtDate(t.entry_time)}</td>
                    </tr>
                    {isExpanded && detail && detail.id === t.id && (
                      <tr className="bg-tint">
                        <td colSpan={9} className="px-4 py-4">
                          <div className="space-y-2 text-xs pl-2 border-l-2 border-accent/30">
                            {detail.entry_thesis && (
                              <p>
                                <span className="text-t4">Thesis: </span>
                                <span className="text-t2">{detail.entry_thesis}</span>
                              </p>
                            )}
                            {detail.exit_reason && (
                              <p>
                                <span className="text-t4">Exit reason: </span>
                                <span className="text-t2">{detail.exit_reason}</span>
                              </p>
                            )}
                            <p className="text-t5">
                              {detail.notes?.length ?? t.note_count} note(s)
                            </p>
                            {detail.notes?.map((n) => (
                              <p key={n.id} className="text-t3 pl-3 border-l border-edge">
                                <span className="text-t5 num">[{n.timestamp}]</span> {n.content}
                              </p>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
