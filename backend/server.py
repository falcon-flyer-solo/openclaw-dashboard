"""OpenClaw Trading Dashboard — FastAPI backend.

Read-only API serving account data, trade history, charts, strategies, and outlook.
All data sourced from Alpaca SDK, trades.db, and workspace markdown files.
"""

import json
import os
import re
import sqlite3
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

from alpaca.trading.client import TradingClient
from alpaca.data.historical.crypto import CryptoHistoricalDataClient
from alpaca.data.requests import CryptoBarsRequest
from alpaca.data.timeframe import TimeFrame, TimeFrameUnit

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------
OPENCLAW_DIR = Path.home() / ".openclaw"
ENV_FILE = OPENCLAW_DIR / ".env"
PIPELINE_DIR = OPENCLAW_DIR / "pipeline"
DB_PATH = PIPELINE_DIR / "trades.db"
WATCHES_FILE = PIPELINE_DIR / "watches.json"
WORKSPACE_DIR = OPENCLAW_DIR / "workspace"
STRATEGIES_DIR = WORKSPACE_DIR / "strategies"
OUTLOOK_FILE = WORKSPACE_DIR / "OUTLOOK.md"

# ---------------------------------------------------------------------------
# Environment
# ---------------------------------------------------------------------------
def load_env():
    """Load .env file into os.environ (same pattern as watchtower)."""
    if not ENV_FILE.exists():
        return
    for line in ENV_FILE.read_text().splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, _, val = line.partition("=")
            os.environ.setdefault(key.strip(), val.strip())


load_env()

# ---------------------------------------------------------------------------
# Alpaca clients (lazy singleton)
# ---------------------------------------------------------------------------
_trading: Optional[TradingClient] = None
_data: Optional[CryptoHistoricalDataClient] = None


def get_clients():
    global _trading, _data
    if _trading is None:
        key = os.environ.get("ALPACA_API_KEY")
        secret = os.environ.get("ALPACA_API_SECRET")
        if not key or not secret:
            raise RuntimeError("ALPACA_API_KEY and ALPACA_API_SECRET must be set")
        _trading = TradingClient(key, secret, paper=True)
        _data = CryptoHistoricalDataClient(key, secret)
    return _trading, _data


# ---------------------------------------------------------------------------
# Database (read-only)
# ---------------------------------------------------------------------------
def get_db() -> sqlite3.Connection:
    db = sqlite3.connect(f"file:{DB_PATH}?mode=ro", uri=True)
    db.row_factory = sqlite3.Row
    return db


# ---------------------------------------------------------------------------
# Timeframe map (same as alpaca_tool.py)
# ---------------------------------------------------------------------------
TF_MAP = {
    "1min": TimeFrame(1, TimeFrameUnit.Minute),
    "5min": TimeFrame(5, TimeFrameUnit.Minute),
    "15min": TimeFrame(15, TimeFrameUnit.Minute),
    "1h": TimeFrame(1, TimeFrameUnit.Hour),
    "4h": TimeFrame(4, TimeFrameUnit.Hour),
    "1day": TimeFrame(1, TimeFrameUnit.Day),
    "1week": TimeFrame(1, TimeFrameUnit.Week),
}

# ---------------------------------------------------------------------------
# App
# ---------------------------------------------------------------------------
app = FastAPI(title="OpenClaw Dashboard API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
@app.get("/api/account")
def account():
    trading, _ = get_clients()
    a = trading.get_account()
    return {
        "id": str(a.id),
        "status": a.status.value,
        "cash": float(a.cash),
        "portfolio_value": float(a.portfolio_value),
        "buying_power": float(a.buying_power),
        "equity": float(a.equity),
        "long_market_value": float(a.long_market_value),
        "crypto_status": a.crypto_status.value,
        "daytrade_count": a.daytrade_count,
        "pnl_dollars": float(a.equity) - 10000.0,
        "pnl_pct": ((float(a.equity) - 10000.0) / 10000.0) * 100,
    }


@app.get("/api/positions")
def positions():
    trading, _ = get_clients()
    pos = trading.get_all_positions()
    return [
        {
            "symbol": p.symbol,
            "qty": float(p.qty),
            "avg_entry_price": float(p.avg_entry_price),
            "current_price": float(p.current_price),
            "market_value": float(p.market_value),
            "unrealized_pl": float(p.unrealized_pl),
            "unrealized_plpc": float(p.unrealized_plpc) * 100,
            "side": str(p.side),
        }
        for p in pos
    ]


@app.get("/api/trades")
def trades(
    status: str = Query("all", pattern="^(all|open|closed|cancelled)$"),
    limit: int = Query(50, ge=1, le=500),
):
    db = get_db()
    query = "SELECT t.*, (SELECT COUNT(*) FROM trade_notes tn WHERE tn.trade_id = t.id) AS note_count FROM trades t"
    params: list = []
    if status != "all":
        query += " WHERE t.status = ?"
        params.append(status)
    query += " ORDER BY t.id DESC LIMIT ?"
    params.append(limit)
    rows = db.execute(query, params).fetchall()
    db.close()
    return [dict(r) for r in rows]


@app.get("/api/trades/{trade_id}")
def trade_detail(trade_id: int):
    db = get_db()
    trade = db.execute("SELECT * FROM trades WHERE id = ?", (trade_id,)).fetchone()
    if not trade:
        db.close()
        return {"error": "Trade not found"}
    notes = db.execute(
        "SELECT * FROM trade_notes WHERE trade_id = ? ORDER BY timestamp",
        (trade_id,),
    ).fetchall()
    db.close()
    result = dict(trade)
    result["notes"] = [dict(n) for n in notes]
    return result


@app.get("/api/bars")
def bars(
    symbol: str = Query("BTC/USD"),
    timeframe: str = Query("1Day"),
    limit: int = Query(90, ge=1, le=500),
):
    _, data = get_clients()

    # Normalize symbol
    symbol = symbol.upper()
    if "/" not in symbol:
        for base in ["BTC", "ETH", "SOL", "DOGE"]:
            if symbol == base or symbol == f"{base}USD":
                symbol = f"{base}/USD"
                break

    tf = TF_MAP.get(timeframe.lower())
    if not tf:
        return {"error": f"Invalid timeframe. Options: {', '.join(TF_MAP.keys())}"}

    now = datetime.now(timezone.utc)
    tf_lower = timeframe.lower()
    if "min" in tf_lower:
        start = now - timedelta(minutes=limit * int(tf_lower.replace("min", "")) * 2)
    elif "h" in tf_lower:
        start = now - timedelta(hours=limit * int(tf_lower.replace("h", "")) * 2)
    elif "week" in tf_lower:
        start = now - timedelta(weeks=limit * 2)
    else:
        start = now - timedelta(days=limit * 2)

    req = CryptoBarsRequest(symbol_or_symbols=symbol, timeframe=tf, start=start, limit=limit)
    bar_data = data.get_crypto_bars(req)
    try:
        bar_list = bar_data[symbol]
    except (KeyError, AttributeError):
        bar_list = []

    return [
        {
            "time": int(b.timestamp.timestamp()),
            "open": float(b.open),
            "high": float(b.high),
            "low": float(b.low),
            "close": float(b.close),
            "volume": float(b.volume),
        }
        for b in bar_list[-limit:]
    ]


@app.get("/api/strategies")
def strategies():
    results = []

    # Load watches.json for cross-reference
    watches = {}
    if WATCHES_FILE.exists():
        try:
            watch_data = json.loads(WATCHES_FILE.read_text())
            for w in watch_data:
                watches[w["name"]] = w
        except Exception:
            pass

    # Parse strategy markdown files
    if not STRATEGIES_DIR.exists():
        return results

    for md_file in sorted(STRATEGIES_DIR.glob("*.md")):
        if md_file.name.startswith("_") or md_file.name == "INDEX.md":
            continue

        text = md_file.read_text()
        name = md_file.stem

        # Extract metadata
        status_match = re.search(r"\*\*Status:\*\*\s*(\w+)", text)
        status = status_match.group(1).lower() if status_match else "unknown"

        ticker_match = re.search(r"\*\*Ticker\(s\):\*\*\s*(.+)", text)
        ticker = ticker_match.group(1).strip() if ticker_match else ""

        timeframe_match = re.search(r"\*\*Timeframe:\*\*\s*(\w+)", text)
        timeframe = timeframe_match.group(1).strip() if timeframe_match else ""

        # Extract card section
        card = ""
        card_match = re.search(r"## Card\s*\n+(.*?)(?=\n---|\n## )", text, re.DOTALL)
        if card_match:
            card = card_match.group(1).strip()

        # Extract conditions from yaml block
        conditions = []
        yaml_match = re.search(r"entry_conditions:\s*\n((?:\s+-.*\n?)*)", text)
        if yaml_match:
            for cond_match in re.finditer(
                r"-\s*indicator:\s*(\S+).*?operator:\s*\"?([<>=!]+)\"?.*?value:\s*(\S+)",
                yaml_match.group(1),
                re.DOTALL,
            ):
                conditions.append({
                    "indicator": cond_match.group(1),
                    "operator": cond_match.group(2),
                    "value": cond_match.group(3),
                })

        # Cross-reference with watches.json
        watch = watches.get(name, {})
        watch_enabled = watch.get("enabled", False)

        results.append({
            "name": name,
            "file": md_file.name,
            "status": status,
            "ticker": ticker,
            "timeframe": timeframe,
            "card": card,
            "conditions": conditions if conditions else watch.get("conditions", []),
            "watch_enabled": watch_enabled,
        })

    return results


@app.get("/api/outlook")
def outlook():
    if not OUTLOOK_FILE.exists():
        return {"error": "OUTLOOK.md not found"}

    text = OUTLOOK_FILE.read_text()

    # Extract updated timestamp and stance from the blockquote line
    updated = ""
    stance = ""
    header_match = re.search(r"Updated:\s*(.+?)\s*\|\s*Stance:\s*(.+)", text)
    if header_match:
        updated = header_match.group(1).strip()
        stance = header_match.group(2).strip()

    # Extract just the stance keyword for badge coloring
    stance_keyword = ""
    for kw in ["bearish", "bullish", "neutral"]:
        if kw in stance.lower():
            stance_keyword = kw
            break

    return {
        "updated": updated,
        "stance": stance,
        "stance_keyword": stance_keyword,
        "body": text,
    }


# ---------------------------------------------------------------------------
# Entrypoint
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=3001)
