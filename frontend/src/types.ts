export interface Account {
  id: string;
  status: string;
  cash: number;
  portfolio_value: number;
  buying_power: number;
  equity: number;
  long_market_value: number;
  crypto_status: string;
  daytrade_count: number;
  pnl_dollars: number;
  pnl_pct: number;
}

export interface Position {
  symbol: string;
  qty: number;
  avg_entry_price: number;
  current_price: number;
  market_value: number;
  unrealized_pl: number;
  unrealized_plpc: number;
  side: string;
}

export interface Trade {
  id: number;
  strategy: string;
  symbol: string;
  side: string;
  entry_price: number;
  entry_qty: number;
  entry_time: string;
  exit_price: number | null;
  exit_qty: number | null;
  exit_time: string | null;
  pnl_dollars: number | null;
  pnl_pct: number | null;
  status: string;
  signal_source: string | null;
  entry_thesis: string | null;
  exit_reason: string | null;
  tags: string | null;
  created_at: string;
  updated_at: string;
  note_count: number;
  notes?: TradeNote[];
}

export interface TradeNote {
  id: number;
  trade_id: number;
  timestamp: string;
  content: string;
}

export interface Bar {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface Strategy {
  name: string;
  file: string;
  status: string;
  ticker: string;
  timeframe: string;
  card: string;
  conditions: Condition[];
  watch_enabled: boolean;
}

export interface Condition {
  indicator: string;
  operator: string;
  value: string | number;
  timeframe?: string;
}

export interface Outlook {
  updated: string;
  stance: string;
  stance_keyword: string;
  body: string;
}
