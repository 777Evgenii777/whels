import { useCallback, useRef, useState, type ReactNode } from "react";
import confetti from "canvas-confetti";
import Wheel, { type SpinCommand } from "./components/Wheel";
import {
  SEGMENTS,
  KIND_META,
  drawSegment,
  makePromoCode,
  makeTicketId,
  timeStamp,
  type Segment,
} from "./lib/data";
import { useReveal } from "./hooks/useReveal";
import {
  GearIcon,
  WrenchIcon,
  CopyIcon,
  CheckIcon,
  BoltIcon,
  ScanIcon,
  ClockIcon,
  TicketIcon,
} from "./components/icons";

/* ------------------------------------------------------------------ */

interface SpinResult {
  seg: Segment;
  code: string;
  ticket: string;
  time: string;
}

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const { ref, shown } = useReveal();
  return (
    <div
      ref={ref}
      className={`reveal ${shown ? "is-in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function Led({ color = "#7ED957" }: { color?: string }) {
  return (
    <span
      className="animate-led inline-block h-2 w-2 rounded-full"
      style={{ background: color, boxShadow: `0 0 8px ${color}` }}
    />
  );
}

/* ------------------------------------------------------------------ */

export default function App() {
  const [command, setCommand] = useState<SpinCommand | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<SpinResult | null>(null);
  const [copied, setCopied] = useState(false);
  const seqRef = useRef(0);
  const copyTimer = useRef<number | null>(null);

  const spin = useCallback(() => {
    if (spinning) return;
    seqRef.current += 1;
    setCommand({ seq: seqRef.current, index: drawSegment() });
    setSpinning(true);
    setResult(null);
    setCopied(false);
  }, [spinning]);

  const onSpinEnd = useCallback((index: number) => {
    const seg = SEGMENTS[index];
    const res: SpinResult = {
      seg,
      code: makePromoCode(seg.kind),
      ticket: makeTicketId(),
      time: timeStamp(),
    };
    setSpinning(false);
    setResult(res);

    const colors = ["#FE5000", "#0762C8", "#FFB800", "#0B0D10", "#FFFFFF"];
    confetti({
      particleCount: 110,
      spread: 85,
      startVelocity: 42,
      origin: { x: 0.5, y: 0.32 },
      colors,
      ticks: 240,
      scalar: 1.05,
      zIndex: 60,
    });
    window.setTimeout(() => {
      confetti({
        particleCount: 60,
        angle: 60,
        spread: 60,
        startVelocity: 50,
        origin: { x: 0.05, y: 0.5 },
        colors,
        ticks: 220,
        zIndex: 60,
      });
      confetti({
        particleCount: 60,
        angle: 120,
        spread: 60,
        startVelocity: 50,
        origin: { x: 0.95, y: 0.5 },
        colors,
        ticks: 220,
        zIndex: 60,
      });
    }, 260);
  }, []);

  const copyCode = useCallback(async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.code);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = result.code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 1800);
  }, [result]);

  const meta = result ? KIND_META[result.seg.kind] : null;
  const stampColor = meta ? (meta.color === "#0B0D10" ? "#16191F" : meta.color) : "#0B0D10";
  const statusText = spinning ? "ВРАЩЕНИЕ" : result ? "ГОТОВО" : "ОЖИДАНИЕ";

  return (
    <div className="bg-blueprint relative min-h-screen overflow-x-clip">
      {/* фоновая механика */}
      <div className="pointer-events-none fixed -right-40 -top-40 z-0 opacity-[0.05]">
        <GearIcon size={560} className="animate-spin-slower text-ink" strokeWidth={1} />
      </div>
      <div className="pointer-events-none fixed -bottom-52 -left-52 z-0 opacity-[0.05]">
        <GearIcon size={620} className="animate-spin-reverse text-steel" strokeWidth={1} />
      </div>

      {/* статус-бар */}
      <div className="relative z-20 flex items-center justify-between gap-4 bg-ink px-5 py-1.5 text-[10px] font-bold tracking-[0.2em] text-white">
        <span className="font-mono">FIT SERVICE // DIGITAL NETWORK</span>
        <span className="hidden items-center gap-2 font-mono text-white/70 md:flex">
          <Led />
          ЦЕХ ЛОЯЛЬНОСТИ: ОНЛАЙН
        </span>
        <span className="font-mono text-white/50">MODULE v4.2.0</span>
      </div>
      <div className="caution-thin relative z-20 h-2" />

      <main className="relative z-10">
        {/* ============ 01 · ЗАГОЛОВОК ============ */}
        <header className="mx-auto max-w-5xl px-6 pt-14 md:pt-20">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <div className="mb-5 flex items-center gap-2.5 text-steel">
                <GearIcon size={20} className="animate-spin-slow" />
                <span className="font-mono text-[11px] font-extrabold tracking-[0.24em]">
                  ЦЕХ ЛОЯЛЬНОСТИ // СЕКТОР 07
                </span>
              </div>
              <h1 className="font-display text-5xl font-black leading-[0.98] tracking-tight text-ink md:text-6xl xl:text-7xl">
                <span className="inline-block -skew-x-6">БАРАБАН</span>
                <br />
                <span className="inline-block -skew-x-6 bg-brand px-3 text-white shadow-press-sm">
                  ПРИЗОВ
                </span>
              </h1>
            </div>
            <div className="lg:col-span-5">
              <p className="text-[15px] font-medium leading-relaxed text-ink/65">
                Испытательный стенд для клиентов FIT SERVICE. Нажмите на барабан —
                указатель выберет сектор:{" "}
                <b className="font-extrabold text-ink">бесплатная диагностика</b> или
                скидка до <b className="font-extrabold text-ink">20%</b> на обслуживание
                автомобиля.
              </p>
              <p className="mt-4 flex items-center gap-2 font-mono text-[10px] font-extrabold tracking-[0.2em] text-ink/45">
                <span className="inline-block h-1.5 w-1.5 bg-brand" />
                БЕЗ ПРОИГРЫШНЫХ СЕКТОРОВ · КОД — МГНОВЕННО
              </p>
            </div>
          </div>
        </header>

        {/* ============ 02 · БАРАБАН ============ */}
        <section className="mx-auto max-w-5xl px-6 pt-12 md:pt-16">
          <Reveal>
            <div className="border-2 border-ink bg-white shadow-press">
              {/* шапка стенда */}
              <div className="flex items-center justify-between gap-3 border-b-2 border-ink px-5 py-3">
                <span className="flex items-center gap-2.5">
                  <ScanIcon size={18} className="text-steel" />
                  <span className="font-display text-[13px] font-extrabold uppercase tracking-tight text-ink">
                    Сектор вращения <span className="text-brand">// WHEEL-07</span>
                  </span>
                </span>
                <span className="flex items-center gap-2 font-mono text-[10px] font-extrabold tracking-[0.2em] text-ink/50">
                  <Led color={spinning ? "#FE5000" : "#FFB800"} />
                  {statusText}
                </span>
              </div>
              <div className="caution-thin h-1.5 opacity-80" />

              {/* зона барабана */}
              <div className="bg-dots relative px-6 pb-9 pt-10 md:px-10">
                <span className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rotate-90 font-mono text-[10px] font-extrabold tracking-[0.4em] text-ink/25 xl:block">
                  ИСПЫТАТЕЛЬНЫЙ СТЕНД · ДОПУСК 20%
                </span>

                {/* барабан — запуск по клику */}
                <div
                  role="button"
                  tabIndex={0}
                  aria-label="Запустить барабан"
                  onClick={spin}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      spin();
                    }
                  }}
                  className={`group relative mx-auto w-full max-w-[540px] outline-none ${
                    spinning ? "cursor-wait" : "cursor-pointer"
                  }`}
                >
                  {!spinning && (
                    <div className="animate-breathe pointer-events-none absolute -inset-3 z-10 rounded-full border-2 border-dashed border-brand/70" />
                  )}
                  <div
                    className={`transition-transform duration-300 ${
                      !spinning ? "group-hover:scale-[1.02] group-active:scale-[0.99]" : ""
                    }`}
                  >
                    <Wheel command={command} spinning={spinning} onSpinEnd={onSpinEnd} />
                  </div>
                </div>

                {/* подсказка */}
                <div className="mt-8 flex items-center justify-center gap-3">
                  <span className="h-px w-10 bg-ink/20 md:w-20" />
                  <p
                    className={`font-mono text-[11px] font-extrabold tracking-[0.18em] ${
                      spinning ? "text-brand" : result ? "text-steel" : "text-ink/50"
                    }`}
                  >
                    {spinning
                      ? ">>> УКАЗАТЕЛЬ ВЫБИРАЕТ СЕКТОР <<<"
                      : result
                        ? "ПРИЗ ЗАФИКСИРОВАН · ЖМИТЕ НА БАРАБАН ЕЩЁ РАЗ"
                        : "НАЖМИТЕ НА БАРАБАН"}
                    {!spinning && !result && (
                      <span className="animate-caret text-brand">▊</span>
                    )}
                  </p>
                  <span className="h-px w-10 bg-ink/20 md:w-20" />
                </div>
              </div>

              {/* панель результата */}
              <div className="border-t-2 border-ink">
                {!result ? (
                  <div className="flex items-center justify-center gap-3 px-6 py-5">
                    <span className="h-px flex-1 bg-line" />
                    <p className="font-mono text-[10.5px] font-bold tracking-[0.16em] text-ink/40">
                      {spinning ? ">>> ЦИКЛ ВРАЩЕНИЯ АКТИВЕН <<<" : "СТЕНД ГОТОВ К ЗАПУСКУ"}
                    </p>
                    <span className="h-px flex-1 bg-line" />
                  </div>
                ) : (
                  <div className="animate-pop relative overflow-hidden">
                    <div className="absolute inset-y-0 left-0 w-2.5" style={{ background: stampColor }} />
                    <div className="grid gap-5 px-6 py-6 md:grid-cols-[1fr_auto] md:items-center md:px-8">
                      <div>
                        <p className="mb-1.5 font-mono text-[10px] font-extrabold tracking-[0.22em] text-ink/45">
                          БИЛЕТ №{result.ticket} · {result.time} · СЕКТОР ЗАФИКСИРОВАН
                        </p>
                        <h3 className="font-display text-[26px] font-black leading-none tracking-tight text-ink md:text-[30px]">
                          {result.seg.title.toUpperCase()}
                        </h3>
                        <p className="mt-2 text-sm font-medium text-ink/60">{result.seg.note}.</p>

                        <div className="mt-4 flex flex-wrap items-stretch gap-2.5">
                          <div className="flex items-center gap-3 border-2 border-dashed border-ink bg-paper px-4 py-2.5">
                            <TicketIcon size={18} className="text-brand" />
                            <span className="font-mono text-lg font-extrabold tracking-[0.12em] text-ink">
                              {result.code}
                            </span>
                          </div>
                          <button
                            onClick={copyCode}
                            className={`flex items-center gap-2 border-2 border-ink px-4 py-2.5 font-mono text-[11px] font-extrabold tracking-[0.18em] shadow-press-sm transition-all active:translate-x-[3px] active:translate-y-[3px] active:shadow-none ${
                              copied ? "bg-steel text-white" : "bg-hi text-ink hover:brightness-95"
                            }`}
                          >
                            {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
                            {copied ? "СКОПИРОВАНО" : "КОПИРОВАТЬ"}
                          </button>
                        </div>
                        <p className="mt-3 flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.14em] text-ink/40">
                          <ClockIcon size={12} />
                          ДЕЙСТВИТЕЛЕН 7 ДНЕЙ НА ЛЮБОМ ПОСТУ FIT SERVICE
                        </p>
                      </div>

                      {/* штамп */}
                      <div className="relative hidden h-full min-h-[100px] items-center justify-center md:flex">
                        <div
                          className="animate-stamp border-[3px] px-4 py-2 text-center"
                          style={{ borderColor: stampColor }}
                        >
                          <p className="font-display text-xl font-black tracking-tight" style={{ color: stampColor }}>
                            ВЫИГРЫШ
                          </p>
                          <p className="font-mono text-[9px] font-extrabold tracking-[0.3em] text-ink/40">
                            ПОДТВЕРЖДЕНО
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Reveal>
        </section>

        {/* ============ 03 · РЕГЛАМЕНТ ВЫДАЧИ ============ */}
        <section className="mx-auto max-w-5xl px-6 pb-24 pt-16 md:pt-24">
          <Reveal>
            <div className="mb-12 flex items-center gap-4">
              <WrenchIcon size={24} className="text-brand" />
              <h2 className="font-display text-3xl font-black uppercase tracking-tight text-ink md:text-4xl">
                Регламент выдачи
              </h2>
              <span className="dash-conveyor mt-2 hidden flex-1 opacity-30 md:block" />
            </div>
          </Reveal>

          <div className="md:grid md:grid-cols-3 md:gap-10">
            {[
              {
                n: "01",
                t: "Запуск стенда",
                d: "Нажмите на барабан — механизм раскрутится, а указатель пройдёт все восемь секторов.",
                icon: <BoltIcon size={20} />,
                off: "md:mt-0",
              },
              {
                n: "02",
                t: "Фиксация сектора",
                d: "Указатель останавливается на призовом секторе. Система печатает билет и генерирует промокод.",
                icon: <ScanIcon size={20} />,
                off: "md:mt-14",
              },
              {
                n: "03",
                t: "Применение на посту",
                d: "Назовите код мастеру-приёмщику в любом FIT SERVICE — скидка попадёт в заказ-наряд.",
                icon: <WrenchIcon size={20} />,
                off: "md:mt-28",
              },
            ].map((s, i) => (
              <Reveal key={s.n} delay={i * 130} className={s.off}>
                <div className="group relative mb-12 md:mb-0">
                  <span
                    className="pointer-events-none absolute -top-8 right-0 font-display text-[92px] font-black leading-none text-transparent transition-colors duration-300 group-hover:text-brand/10"
                    style={{ WebkitTextStroke: "2px rgba(11,13,16,0.16)" }}
                  >
                    {s.n}
                  </span>
                  <p className="mb-3 font-mono text-[10px] font-extrabold tracking-[0.24em] text-ink/40">
                    ШАГ {s.n} / 03
                  </p>
                  <div className="mb-4 flex h-[52px] w-[52px] items-center justify-center border-2 border-ink bg-ink text-hi shadow-press-sm transition-all duration-200 group-hover:-translate-y-1 group-hover:bg-brand group-hover:text-white">
                    {s.icon}
                  </div>
                  <h3 className="font-display text-xl font-extrabold tracking-tight text-ink">{s.t}</h3>
                  <p className="mt-2 max-w-xs text-sm font-medium leading-relaxed text-ink/60">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={220}>
            <p className="mt-14 border-t-2 border-ink/10 pt-4 text-center font-mono text-[10px] font-bold tracking-[0.22em] text-ink/35">
              АКЦИЯ НЕ ЯВЛЯЕТСЯ ПУБЛИЧНОЙ ОФЕРТОЙ · FIT SERVICE © 2026
            </p>
          </Reveal>
        </section>
      </main>
    </div>
  );
}
