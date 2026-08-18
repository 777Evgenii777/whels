import { memo, type CSSProperties } from "react";
import type { FeedItem } from "../lib/data";
import { BoltIcon } from "./icons";

interface Props {
  items: FeedItem[];
}

function badgeStyle(color: string): CSSProperties {
  if (color === "#0B0D10") return { background: "#FFB800", color: "#0B0D10" };
  if (color === "#FFB800") return { background: "#FFB800", color: "#0B0D10" };
  return { background: color, color: "#FFFFFF" };
}

function Row({ it }: { it: FeedItem }) {
  return (
    <span className="mx-6 inline-flex items-center gap-2.5 text-[11px] font-bold tracking-wider">
      <span className="text-white/40">[ {it.ago.toUpperCase()} ]</span>
      <span className="text-white/75">АВТО {it.mask}</span>
      <span
        className="inline-block -skew-x-12 px-2 py-0.5 font-mono text-[10px] font-extrabold tracking-widest"
        style={badgeStyle(it.color)}
      >
        {it.prize}
      </span>
    </span>
  );
}

function LiveTicker({ items }: Props) {
  const doubled = [...items, ...items];
  return (
    <div className="relative z-10 overflow-hidden border-y-2 border-ink bg-ink py-2.5">
      <div className="absolute left-0 top-0 z-10 flex h-full items-center gap-2 bg-brand px-4">
        <BoltIcon size={14} className="text-ink" />
        <span className="font-mono text-[10px] font-extrabold tracking-[0.22em] text-white">LIVE</span>
        <span className="animate-led h-1.5 w-1.5 rounded-full bg-hi" />
      </div>
      <div className="animate-marquee flex w-max whitespace-nowrap pl-28">
        {doubled.map((it, i) => (
          <Row key={`${it.id}-${i}`} it={it} />
        ))}
      </div>
    </div>
  );
}

export default memo(LiveTicker);
