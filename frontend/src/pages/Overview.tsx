import { useEffect, useState } from "react";
import { fetchAccount, fetchPositions, fetchOutlook } from "../api";
import type { Account, Position, Outlook } from "../types";
import AccountCard from "../components/AccountCard";
import PositionsTable from "../components/PositionsTable";
import OutlookCard from "../components/OutlookCard";

export default function Overview() {
  const [account, setAccount] = useState<Account | null>(null);
  const [positions, setPositions] = useState<Position[]>([]);
  const [outlook, setOutlook] = useState<Outlook | null>(null);
  const [error, setError] = useState("");

  const load = () => {
    fetchAccount().then(setAccount).catch((e) => setError(e.message));
    fetchPositions().then(setPositions).catch(() => {});
    fetchOutlook().then(setOutlook).catch(() => {});
  };

  useEffect(() => {
    load();
    const id = setInterval(load, 30_000);
    return () => clearInterval(id);
  }, []);

  if (error) {
    return <p className="text-loss">Error loading account: {error}</p>;
  }

  if (!account) {
    return <p className="text-t4 text-sm">Loading...</p>;
  }

  return (
    <div className="space-y-6 stagger">
      <h2 className="text-lg font-semibold text-t1">Overview</h2>
      <AccountCard data={account} />
      <div>
        <h3 className="text-[11px] font-medium text-t4 uppercase tracking-wider mb-3">
          Positions
        </h3>
        <PositionsTable data={positions} />
      </div>
      {outlook && <OutlookCard data={outlook} />}
    </div>
  );
}
