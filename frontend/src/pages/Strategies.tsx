import { useEffect, useState } from "react";
import { fetchStrategies } from "../api";
import type { Strategy } from "../types";
import StrategyCard from "../components/StrategyCard";

export default function Strategies() {
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStrategies()
      .then(setStrategies)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-loss">Error: {error}</p>;

  return (
    <div className="space-y-4 stagger">
      <h2 className="text-lg font-semibold text-t1">Strategies</h2>
      {strategies.length === 0 ? (
        <p className="text-t4 text-sm">No strategies found.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {strategies.map((s) => (
            <StrategyCard key={s.name} data={s} />
          ))}
        </div>
      )}
    </div>
  );
}
