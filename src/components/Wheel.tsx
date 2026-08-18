import { memo, useEffect, useRef, useState } from "react";
import { SEGMENTS, SEG_DEG } from "../lib/data";

export const SPIN_MS = 5200;

export interface SpinCommand {
  seq: number;
  index: number;
}

interface WheelProps {
  command: SpinCommand | null;
  spinning: boolean;
  onSpinEnd: (index: number) => void;
}

const C = 320;
const R_OUT = 272;
const R_IN = 94;

function pt(r: number, deg: number): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [C + r * Math.cos(rad), C + r * Math.sin(rad)];
}

function segPath(i: number): string {
  const a0 = i * SEG_DEG;
  const a1 = (i + 1) * SEG_DEG;
  const [x0, y0] = pt(R_OUT, a0);
  const [x1, y1] = pt(R_OUT, a1);
  const [x2, y2] = pt(R_IN, a1);
  const [x3, y3] = pt(R_IN, a0);
  return `M ${x0} ${y0} A ${R_OUT} ${R_OUT} 0 0 1 ${x1} ${y1} L ${x2} ${y2} A ${R_IN} ${R_IN} 0 0 0 ${x3} ${y3} Z`;
}

const TICKS = Array.from({ length: 48 }, (_, i) => i * 7.5);

function Rim() {
  return (
    <g>
      <circle cx={C} cy={C} r={312} fill="#0B0D10" />
      <circle cx={C} cy={C} r={312} fill="none" stroke="#2A2F38" strokeWidth={2} />
      <circle cx={C} cy={C} r={276} fill="none" stroke="#0B0D10" strokeWidth={6} />
      {TICKS.map((a, i) => {
        const major = i % 6 === 0;
        const [x1, y1] = pt(major ? 304 : 298, a);
        const [x2, y2] = pt(major ? 282 : 288, a);
        return (
          <line
            key={a}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={major ? "#FE5000" : "rgba(255,255,255,0.22)"}
            strokeWidth={major ? 3.5 : 2}
          />
        );
      })}
      {/* заклёпки по центрам секторов на ободе */}
      {SEGMENTS.map((_, i) => {
        const [x, y] = pt(294, i * SEG_DEG + SEG_DEG / 2);
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={4.2}
            fill="#16191F"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth={1.4}
          />
        );
      })}
    </g>
  );
}

function Segments() {
  return (
    <g>
      {SEGMENTS.map((s, i) => (
        <path key={i} d={segPath(i)} fill={s.color} stroke="#0B0D10" strokeWidth={2.5} />
      ))}
      {/* светлые разделители поверх стыков */}
      {SEGMENTS.map((_, i) => {
        const [x1, y1] = pt(R_OUT - 2, i * SEG_DEG);
        const [x2, y2] = pt(R_IN + 2, i * SEG_DEG);
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="rgba(255,255,255,0.5)"
            strokeWidth={2}
          />
        );
      })}
    </g>
  );
}

function Labels() {
  return (
    <g>
      {SEGMENTS.map((s, i) => {
        const ac = i * SEG_DEG + SEG_DEG / 2;
        const long = s.small.length > 6;
        return (
          <g key={i} transform={`rotate(${ac} ${C} ${C})`}>
            {/* скидка — по середине сектора, вдоль дуги */}
            <text
              x={C}
              y={138}
              textAnchor="middle"
              dominantBaseline="central"
              fill={s.textColor}
              fontFamily="Unbounded, sans-serif"
              fontWeight={800}
              fontSize={s.big.length > 3 ? 33 : 38}
            >
              {s.big}
            </text>
            {/* название — ниже, ближе к ступице */}
            <text
              x={C}
              y={196}
              textAnchor="middle"
              dominantBaseline="central"
              fill={s.textColor}
              opacity={0.85}
              fontFamily="JetBrains Mono, monospace"
              fontWeight={700}
              fontSize={long ? 11 : 12.5}
              letterSpacing={long ? 0.5 : 2}
            >
              {s.small}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function Hub() {
  const hex = Array.from({ length: 6 }, (_, i) => {
    const rad = ((i * 60 - 90) * Math.PI) / 180;
    return `${C + 34 * Math.cos(rad)},${C + 34 * Math.sin(rad)}`;
  }).join(" ");
  return (
    <g>
      <circle cx={C} cy={C} r={R_IN} fill="#0B0D10" />
      <circle cx={C} cy={C} r={R_IN} fill="none" stroke="#FE5000" strokeWidth={5} />
      <circle
        cx={C}
        cy={C}
        r={78}
        fill="none"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth={1.5}
        strokeDasharray="3 6"
      />
      <polygon points={hex} fill="#16191F" stroke="#FE5000" strokeWidth={3} />
      <circle cx={C} cy={C} r={13} fill="#FE5000" />
      <text
        x={C}
        y={C + 62}
        textAnchor="middle"
        fill="#FFFFFF"
        opacity={0.9}
        fontFamily="JetBrains Mono, monospace"
        fontWeight={700}
        fontSize={15}
        letterSpacing={4}
      >
        FIT·07
      </text>
    </g>
  );
}

function Pointer({ active }: { active: boolean }) {
  return (
    <div
      className={`absolute left-1/2 z-20 -translate-x-1/2 ${active ? "pointer-ticking" : ""}`}
      style={{ top: -14 }}
      aria-hidden
    >
      <svg width="54" height="66" viewBox="0 0 54 66">
        <path
          d="M27 64 L6 19 A11 11 0 0 1 16 4 H38 A11 11 0 0 1 48 19 Z"
          fill="#0B0D10"
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />
        <path d="M27 50 L15 20 H39 Z" fill="#FE5000" />
        <circle cx="27" cy="15" r="5" fill="#FFB800" />
      </svg>
    </div>
  );
}

function Wheel({ command, spinning, onSpinEnd }: WheelProps) {
  const [rotation, setRotation] = useState(0);
  const rotationRef = useRef(0);
  const doneRef = useRef(false);

  useEffect(() => {
    if (!command || command.seq === 0) return;
    doneRef.current = false;
    const a = command.index * SEG_DEG + SEG_DEG / 2;
    const jitter = (Math.random() * 2 - 1) * 15;
    const desiredMod = ((360 - a + jitter) % 360 + 360) % 360;
    const current = ((rotationRef.current % 360) + 360) % 360;
    const delta = ((desiredMod - current) % 360 + 360) % 360;
    const next = rotationRef.current + 5 * 360 + delta;
    rotationRef.current = next;
    setRotation(next);
  }, [command]);

  return (
    <div className="relative mx-auto w-full max-w-[540px] select-none">
      {/* орбитальные кольца */}
      <div className="pointer-events-none absolute -inset-5 animate-spin-slower opacity-60">
        <svg viewBox="0 0 100 100" className="h-full w-full">
          <circle
            cx="50"
            cy="50"
            r="48.5"
            fill="none"
            stroke="#0762C8"
            strokeWidth="0.5"
            strokeDasharray="1.5 4"
          />
        </svg>
      </div>
      <div className="pointer-events-none absolute -inset-5 animate-spin-reverse opacity-40">
        <svg viewBox="0 0 100 100" className="h-full w-full">
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="#FE5000"
            strokeWidth="0.4"
            strokeDasharray="8 10"
          />
        </svg>
      </div>

      <Pointer active={spinning} />

      <div
        className="relative aspect-square"
        style={{ filter: "drop-shadow(0 26px 34px rgba(11,13,16,0.30))" }}
      >
        <div
          className="h-full w-full will-change-transform"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: spinning
              ? `transform ${SPIN_MS}ms cubic-bezier(0.14, 0.82, 0.16, 1)`
              : "none",
          }}
          onTransitionEnd={(e) => {
            if (e.propertyName === "transform" && !doneRef.current && command) {
              doneRef.current = true;
              onSpinEnd(command.index);
            }
          }}
        >
          <svg viewBox="0 0 640 640" className="h-full w-full">
            <Rim />
            <Segments />
            <Labels />
            <Hub />
          </svg>
        </div>

        {/* сканирующая полоса во время вращения */}
        {spinning && (
          <div className="pointer-events-none absolute inset-[7%] overflow-hidden rounded-full">
            <div className="animate-scan h-1/4 w-full bg-gradient-to-b from-transparent via-white/15 to-transparent" />
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(Wheel);
