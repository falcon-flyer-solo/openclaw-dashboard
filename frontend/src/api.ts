import type { Account, Position, Trade, Bar, Strategy, Outlook } from "./types";

const BASE = "/api";

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}

export const fetchAccount = () => get<Account>("/account");
export const fetchPositions = () => get<Position[]>("/positions");

export const fetchTrades = (status = "all", limit = 50) =>
  get<Trade[]>(`/trades?status=${status}&limit=${limit}`);

export const fetchTradeDetail = (id: number) => get<Trade>(`/trades/${id}`);

export const fetchBars = (
  symbol = "BTC/USD",
  timeframe = "1Day",
  limit = 90
) => get<Bar[]>(`/bars?symbol=${encodeURIComponent(symbol)}&timeframe=${timeframe}&limit=${limit}`);

export const fetchStrategies = () => get<Strategy[]>("/strategies");
export const fetchOutlook = () => get<Outlook>("/outlook");
