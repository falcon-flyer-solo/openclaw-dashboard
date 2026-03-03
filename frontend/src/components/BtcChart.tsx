import { useEffect, useRef, useState } from "react";
import { createChart, CandlestickSeries, type IChartApi } from "lightweight-charts";
import { fetchBars } from "../api";
import { useTheme } from "../hooks/useTheme";
import type { Bar } from "../types";

const timeframes = ["1H", "4H", "1D", "1W"];
const tfMap: Record<string, string> = { "1H": "1h", "4H": "4h", "1D": "1Day", "1W": "1Week" };
const barCounts = [30, 60, 90, 180];

const chartThemes = {
  dark: {
    bg: "#0e1726",
    text: "#64748b",
    grid: "#162033",
    border: "#1e293b",
    crosshair: "#22d3ee33",
    up: "#34d399",
    down: "#fb7185",
  },
  light: {
    bg: "#ffffff",
    text: "#64748b",
    grid: "#f1f5f9",
    border: "#e2e8f0",
    crosshair: "#0891b233",
    up: "#059669",
    down: "#e11d48",
  },
};

export default function BtcChart() {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const { theme } = useTheme();
  const [tf, setTf] = useState("1D");
  const [count, setCount] = useState(90);
  const [bars, setBars] = useState<Bar[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchBars("BTC/USD", tfMap[tf], count)
      .then(setBars)
      .catch(() => setBars([]))
      .finally(() => setLoading(false));
  }, [tf, count]);

  useEffect(() => {
    if (!containerRef.current) return;

    if (chartRef.current) {
      chartRef.current.remove();
      chartRef.current = null;
    }

    const t = chartThemes[theme];

    const chart = createChart(containerRef.current, {
      layout: {
        background: { color: t.bg },
        textColor: t.text,
        fontFamily: "'IBM Plex Mono', monospace",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: t.grid },
        horzLines: { color: t.grid },
      },
      width: containerRef.current.clientWidth,
      height: 500,
      timeScale: { borderColor: t.border },
      rightPriceScale: { borderColor: t.border },
      crosshair: {
        vertLine: { color: t.crosshair, labelBackgroundColor: t.bg },
        horzLine: { color: t.crosshair, labelBackgroundColor: t.bg },
      },
    });
    chartRef.current = chart;

    const series = chart.addSeries(CandlestickSeries, {
      upColor: t.up,
      downColor: t.down,
      borderUpColor: t.up,
      borderDownColor: t.down,
      wickUpColor: t.up,
      wickDownColor: t.down,
    });

    if (bars.length > 0) {
      series.setData(
        bars.map((b) => ({
          time: b.time as any,
          open: b.open,
          high: b.high,
          low: b.low,
          close: b.close,
        }))
      );
      chart.timeScale().fitContent();
    }

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        chart.applyOptions({ width: entry.contentRect.width });
      }
    });
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      chart.remove();
      chartRef.current = null;
    };
  }, [bars, theme]);

  return (
    <div>
      <div className="flex items-center gap-4 mb-4">
        <h2 className="text-base font-semibold text-t1">BTC / USD</h2>

        {/* Timeframe */}
        <div className="flex gap-1">
          {timeframes.map((t) => (
            <button
              key={t}
              onClick={() => setTf(t)}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors num ${
                tf === t
                  ? "bg-accent/10 text-accent"
                  : "text-t4 hover:text-t2 hover:bg-tint"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Bar count */}
        <div className="flex gap-1">
          {barCounts.map((n) => (
            <button
              key={n}
              onClick={() => setCount(n)}
              className={`px-2 py-1 text-[11px] rounded-md transition-colors num ${
                count === n
                  ? "bg-tint-active text-t1"
                  : "text-t4 hover:text-t2"
              }`}
            >
              {n}
            </button>
          ))}
        </div>

        {loading && <span className="text-[11px] text-t5 num">Loading...</span>}
      </div>

      <div
        ref={containerRef}
        className="rounded-lg overflow-hidden border border-edge"
      />
    </div>
  );
}
