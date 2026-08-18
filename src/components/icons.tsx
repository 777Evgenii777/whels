import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 24, ...props }: P) {
  return {
    xmlns: "http://www.w3.org/2000/svg",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    ...props,
  };
}

/** шестерня */
export function GearIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M10.3 3.2a1.9 1.9 0 0 1 3.4 0 1.9 1.9 0 0 0 2.7 1.6 1.9 1.9 0 0 1 1.9 3.3 1.9 1.9 0 0 0 0 3.1 1.9 1.9 0 0 1-1.9 3.3 1.9 1.9 0 0 0-2.7 1.6 1.9 1.9 0 0 1-3.4 0 1.9 1.9 0 0 0-2.7-1.6 1.9 1.9 0 0 1-1.9-3.3 1.9 1.9 0 0 0 0-3.1 1.9 1.9 0 0 1 1.9-3.3 1.9 1.9 0 0 0 2.7-1.6Z" />
      <circle cx="12" cy="12" r="3.1" />
    </svg>
  );
}

/** тахометр */
export function GaugeIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M4.6 18.5a9 9 0 1 1 14.8 0" />
      <path d="m12 13.5 3.6-4.2" />
      <circle cx="12" cy="14" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** гаечный ключ */
export function WrenchIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M14.5 6.5a4 4 0 0 0-5.4 4.8L3 17.4a2 2 0 1 0 2.8 2.9l6.2-6.1a4 4 0 0 0 4.9-5.3l-2.6 2.6-2.3-.6-.6-2.3 2.6-2.6Z" />
    </svg>
  );
}

/** билет/талон */
export function TicketIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M3 8V6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5V8a2.2 2.2 0 0 0 0 4v1.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 13.5V12a2.2 2.2 0 0 0 0-4Z" transform="translate(0 2)" />
      <path d="M14 9.5v1.6M14 14v1.6M14 18.5v1" />
    </svg>
  );
}

/** процент */
export function PercentIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M18.5 5.5 5.5 18.5" />
      <circle cx="7.3" cy="7.3" r="2.6" />
      <circle cx="16.7" cy="16.7" r="2.6" />
    </svg>
  );
}

/** копировать */
export function CopyIcon(p: P) {
  return (
    <svg {...base(p)}>
      <rect x="9" y="9" width="12" height="12" rx="1" />
      <path d="M5 15H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 3h9A1.5 1.5 0 0 1 14.5 4.5V5" />
    </svg>
  );
}

/** галочка */
export function CheckIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="m4 12.5 5.5 5.5L20 6.5" />
    </svg>
  );
}

/** стрелка вправо */
export function ArrowRightIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M4.5 12h15" />
      <path d="m13 5.5 6.5 6.5-6.5 6.5" />
    </svg>
  );
}

/** стрелка перезапуска */
export function RestartIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.5-6L3.5 8.5" />
      <path d="M3.5 3.5v5h5" />
    </svg>
  );
}

/** молния */
export function BoltIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5L13 2Z" />
    </svg>
  );
}

/** часы */
export function ClockIcon(p: P) {
  return (
    <svg {...base(p)}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5l3.2 2" />
    </svg>
  );
}

/** стопка/реестр */
export function LedgerIcon(p: P) {
  return (
    <svg {...base(p)}>
      <rect x="4" y="3" width="16" height="18" rx="1" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </svg>
  );
}

/** сканер/прицел */
export function ScanIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16" />
      <path d="M4 12h16" />
    </svg>
  );
}
