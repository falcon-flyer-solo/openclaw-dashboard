import type { Outlook } from "../types";
import StatusBadge from "./StatusBadge";

const borderByStance: Record<string, string> = {
  bullish: "border-l-gain",
  bearish: "border-l-loss",
  neutral: "border-l-warn",
};

export default function OutlookCard({ data }: { data: Outlook }) {
  const lines = data.body.split("\n");
  const bodyStart = lines.findIndex((l) => l.startsWith("## Stance"));
  const bodyText = bodyStart >= 0 ? lines.slice(bodyStart).join("\n") : data.body;
  const leftBorder = borderByStance[data.stance_keyword?.toLowerCase()] ?? "border-l-t4";

  return (
    <div className={`bg-card rounded-lg border border-edge border-l-2 ${leftBorder} p-5`}>
      <div className="flex items-center gap-3 mb-3">
        <h3 className="text-[11px] font-medium text-t4 uppercase tracking-wider">
          Market Outlook
        </h3>
        <StatusBadge status={data.stance_keyword || "neutral"} />
        <span className="text-[11px] text-t5 ml-auto num">{data.updated}</span>
      </div>
      <p className="text-sm text-t2 mb-3">{data.stance}</p>
      <pre className="text-xs text-t4 whitespace-pre-wrap font-sans leading-relaxed">
        {bodyText}
      </pre>
    </div>
  );
}
