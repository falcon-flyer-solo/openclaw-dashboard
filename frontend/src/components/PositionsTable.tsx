import type { Position } from "../types";

function fmt(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export default function PositionsTable({ data }: { data: Position[] }) {
  if (data.length === 0) {
    return (
      <div className="bg-card rounded-lg border border-edge p-6 text-t4 text-sm">
        No open positions.
      </div>
    );
  }

  return (
    <div className="bg-card rounded-lg border border-edge overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-edge text-[11px] text-t4 uppercase tracking-wider">
            <th className="text-left px-4 py-3 font-medium">Symbol</th>
            <th className="text-right px-4 py-3 font-medium">Qty</th>
            <th className="text-right px-4 py-3 font-medium">Entry</th>
            <th className="text-right px-4 py-3 font-medium">Current</th>
            <th className="text-right px-4 py-3 font-medium">Mkt Value</th>
            <th className="text-right px-4 py-3 font-medium">P&L $</th>
            <th className="text-right px-4 py-3 font-medium">P&L %</th>
          </tr>
        </thead>
        <tbody>
          {data.map((p) => {
            const up = p.unrealized_pl >= 0;
            const color = up ? "text-gain" : "text-loss";
            const sign = up ? "+" : "";
            return (
              <tr key={p.symbol} className="border-b border-edge/50 hover:bg-tint transition-colors">
                <td className="px-4 py-3 font-medium text-t1">{p.symbol}</td>
                <td className="px-4 py-3 text-right num text-t2">{p.qty}</td>
                <td className="px-4 py-3 text-right num text-t3">{fmt(p.avg_entry_price)}</td>
                <td className="px-4 py-3 text-right num text-t2">{fmt(p.current_price)}</td>
                <td className="px-4 py-3 text-right num text-t2">{fmt(p.market_value)}</td>
                <td className={`px-4 py-3 text-right num font-medium ${color}`}>
                  {sign}{fmt(p.unrealized_pl)}
                </td>
                <td className={`px-4 py-3 text-right num font-medium ${color}`}>
                  {sign}{p.unrealized_plpc.toFixed(2)}%
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
