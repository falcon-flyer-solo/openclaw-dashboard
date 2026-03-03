import { useEffect, useState } from "react";
import { fetchTrades } from "../api";
import type { Trade } from "../types";
import BtcChart from "../components/BtcChart";
import TradeHistoryTable from "../components/TradeHistoryTable";

type Filter = "all" | "open" | "closed";

export default function Trades() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchTrades(filter, 100)
      .then(setTrades)
      .catch((e) => setError(e.message));
  }, [filter]);

  if (error) return <p className="text-loss">Error: {error}</p>;

  return (
    <div className="space-y-6 stagger">
      <BtcChart />
      <TradeHistoryTable data={trades} filter={filter} onFilterChange={setFilter} />
    </div>
  );
}
