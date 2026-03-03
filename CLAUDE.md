# OpenClaw Trading Dashboard

Read-only web dashboard for the trading pipeline. Dark theme, localhost only.

## Quick Start

```bash
# Start
systemctl --user start dashboard-frontend   # auto-starts backend too

# Stop
systemctl --user stop dashboard-frontend dashboard-backend

# Status
systemctl --user status dashboard-backend dashboard-frontend

# Logs
journalctl --user -u dashboard-backend -f
journalctl --user -u dashboard-frontend -f
```

- **Frontend:** http://localhost:5173 (Vite + React + Tailwind)
- **Backend API:** http://127.0.0.1:3001 (FastAPI)
- **API docs:** http://127.0.0.1:3001/docs

## Pages

| Route | What it shows |
|-------|---------------|
| `/` | Account stats (equity, cash, buying power, P&L), open positions, market outlook |
| `/trades` | Trade history from `trades.db` — filterable (All/Open/Closed), click row to expand thesis/notes |
| `/chart` | BTC/USD candlestick chart — timeframe buttons (1H/4H/1D/1W), bar count selector |
| `/strategies` | Strategy cards parsed from `workspace/strategies/*.md` — status, conditions, watch state |

## API Endpoints

All `GET`, all read-only. No auth (localhost only).

| Endpoint | Source |
|----------|--------|
| `/api/account` | Alpaca `TradingClient.get_account()` |
| `/api/positions` | Alpaca `TradingClient.get_all_positions()` |
| `/api/trades?status=all&limit=50` | `pipeline/trades.db` (opened read-only) |
| `/api/trades/{id}` | Single trade + notes array |
| `/api/bars?symbol=BTC/USD&timeframe=1Day&limit=90` | Alpaca `CryptoHistoricalDataClient` |
| `/api/strategies` | Parses `workspace/strategies/*.md` + cross-refs `pipeline/watches.json` |
| `/api/outlook` | Parses `workspace/OUTLOOK.md` |

## Architecture

```
Browser (:5173) → Vite proxy → FastAPI (:3001) → Alpaca SDK / trades.db / workspace files
```

Overview page auto-refreshes every 30s. No WebSockets, no database writes, no auth.

## Files

- `backend/server.py` — all API routes (~230 lines)
- `frontend/src/` — React app (types, api client, 7 components, 4 pages)
- `start.sh` — manual launcher (alternative to systemd)

## Systemd Services

- `dashboard-backend.service` — FastAPI on :3001
- `dashboard-frontend.service` — Vite on :5173 (depends on backend)

Both in `~/.config/systemd/user/`. Frontend requires backend — starting frontend auto-starts backend, stopping backend auto-stops frontend.
