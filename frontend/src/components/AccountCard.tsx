import type { Account } from "../types";

function fmt(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export default function AccountCard({ data }: { data: Account }) {
  const up = data.pnl_dollars >= 0;
  const pnlColor = up ? "text-gain" : "text-loss";
  const pnlBorder = up ? "border-t-gain" : "border-t-loss";
  const sign = up ? "+" : "";

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 stagger">
      <Stat label="Portfolio Value" value={fmt(data.portfolio_value)} />
      <Stat label="Cash" value={fmt(data.cash)} />
      <Stat label="Buying Power" value={fmt(data.buying_power)} />
      <Stat
        label="Total P&L"
        value={`${sign}${fmt(data.pnl_dollars)}`}
        sub={`${sign}${data.pnl_pct.toFixed(2)}%`}
        color={pnlColor}
        borderColor={pnlBorder}
      />
    </div>
  );
}

function Stat({
  label,
  value,
  sub,
  color,
  borderColor,
}: {
  label: string;
  value: string;
  sub?: string;
  color?: string;
  borderColor?: string;
}) {
  return (
    <div
      className={`bg-card rounded-lg p-4 border border-edge border-t-2 ${
        borderColor ?? "border-t-accent"
      }`}
    >
      <p className="text-[11px] text-t4 uppercase tracking-wider mb-2 font-medium">
        {label}
      </p>
      <p className={`text-xl font-semibold num ${color ?? "text-t1"}`}>
        {value}
      </p>
      {sub && (
        <p className={`text-sm mt-1 num ${color ?? "text-t3"}`}>{sub}</p>
      )}
    </div>
  );
}
