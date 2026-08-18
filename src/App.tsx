import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import confetti from "canvas-confetti";
import Wheel, { SPIN_MS, type SpinCommand } from "./components/Wheel";
import LiveTicker from "./components/LiveTicker";
import {
  SEGMENTS,
  KIND_META,
  drawSegment,
  makePromoCode,
  makeTicketId,
  makeFeedItem,
  seedFeed,
  timeStamp,
  type Segment,
  type FeedItem,
  type PrizeKind,
} from "./lib/data";
import { useReveal, useCountUp } from "./hooks/useReveal";
import {
  GearIcon,
  GaugeIcon,
  WrenchIcon,
  TicketIcon,
  PercentIcon,
  CopyIcon,
  CheckIcon,
  ArrowRightIcon,
  RestartIcon,
  BoltIcon,
  ClockIcon,
  LedgerIcon,
  ScanIcon,
} from "./components/icons";

/* ------------------------------------------------------------------ */

interface SpinResult {
  seg: Segment;
  code: string;
  ticket: string;
  time: string;
}

interface LogEntry {
  id: string;
  time: string;
  ticket: string;
  tag: string;
  color: string;
}

const COOLDOWN_S = 9;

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
  const [log, setLog] = useState<LogEntry[]>([]);
  const [cooldown, setCooldown] = useState(0);
  const [copied, setCopied] = useState(false);
  const [shake, setShake] = useState(0);
  const [feed, setFeed] = useState<FeedItem[]>(() => seedFeed(12));
  const seqRef = useRef(0);
  const copyTimer = useRef<number | null>(null);

  /* обратный отсчёт перезарядки */
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  const spin = useCallback(() => {
    if (spinning || cooldown > 0) {
      setShake((s) => s + 1);
      return;
    }
    seqRef.current += 1;
    const index = drawSegment();
    setCommand({ seq: seqRef.current, index });
    setSpinning(true);
    setResult(null);
    setCopied(false);
  }, [spinning, cooldown]);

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
    setCooldown(COOLDOWN_S);
    setLog((prev) =>
      [
        {
          id: res.ticket + res.time + String(Math.random()),
          time: res.time,
          ticket: res.ticket,
          tag: KIND_META[seg.kind].tag,
          color: seg.color,
        },
        ...prev,
      ].slice(0, 6)
    );
    setFeed((prev) => [makeFeedItem(true, index), ...prev].slice(0, 14));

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

  const buttonDisabled = spinning || cooldown > 0;
  const meta = result ? KIND_META[result.seg.kind] : null;
  const bestTag = log.length
    ? log.map((l) => l.tag).find((t) => t.includes("20")) ?? log[0].tag
    : "—";

  return (
    <div className="bg-blueprint relative min-h-screen overflow-x-clip">
      {/* фоновая механика */}
      <div className="pointer-events-none fixed -right-40 -top-40 z-0 opacity-[0.05]">
        <GearIcon size={560} className="animate-spin-slower text-ink" strokeWidth={1} />
      </div>
      <div className="pointer-events-none fixed -bottom-52 -left-52 z-0 opacity-[0.05]">
        <GearIcon size={620} className="animate-spin-reverse text-steel" strokeWidth={1} />
      </div>

      {/* ============ СТАТУС-БАР ============ */}
      <div className="relative z-20 flex items-center justify-between gap-4 bg-ink px-5 py-1.5 text-[10px] font-bold tracking-[0.2em] text-white">
        <span className="font-mono">FIT SERVICE // DIGITAL NETWORK</span>
        <span className="hidden items-center gap-2 font-mono text-white/70 md:flex">
          <Led />
          СЕРВЕР ЛОЯЛЬНОСТИ: ОНЛАЙН
        </span>
        <span className="font-mono text-white/50">MODULE v4.2.0-STABLE</span>
      </div>
      <div className="caution-thin relative z-20 h-2" />

      {/* ============ ОСНОВНАЯ СЦЕНА ============ */}
      <main className="relative z-10 mx-auto max-w-6xl px-5 pb-16 pt-10 md:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* -------- ПУЛЬТ УПРАВЛЕНИЯ -------- */}
          <div className="space-y-7 lg:col-span-5">
            <div>
              <div className="mb-4 flex items-center gap-2.5 text-steel">
                <GearIcon size={22} className="animate-spin-slow" />
                <span className="font-mono text-[11px] font-extrabold tracking-[0.24em]">
                  ЦЕХ ЛОЯЛЬНОСТИ // СЕКТОР 07
                </span>
              </div>
              <h1 className="font-display text-[42px] font-black leading-[0.98] tracking-tight text-ink md:text-[52px] xl:text-[58px]">
                <span className="inline-block -skew-x-6">БАРАБАН</span>
                <br />
                <span className="shadow-press-sm inline-block -skew-x-6 bg-brand px-3 text-white">
                  ПРИЗОВ
                </span>
              </h1>
              <p className="mt-5 max-w-md text-[15px] font-medium leading-relaxed text-ink/65">
                Испытательный стенд для клиентов FIT SERVICE. Запускаете барабан —
                указатель фиксирует сектор: бесплатная диагностика или скидка до{" "}
                <b className="font-extrabold text-ink">20%</b> на обслуживание
                автомобиля. Без проигрышных секторов.
              </p>
            </div>

            {/* веса секторов */}
            <div className="shadow-press border-2 border-ink bg-white">
              <div className="flex items-center justify-between border-b-2 border-ink bg-paper px-4 py-2.5">
                <span className="flex items-center gap-2 font-mono text-[10px] font-extrabold tracking-[0.22em] text-ink/70">
                  <GaugeIcon size={15} className="text-steel" />
                  ВЕСА СЕКТОРОВ
                </span>
                <span className="font-mono text-[10px] font-bold text-ink/40">8 СЕКТОРОВ</span>
              </div>
              <div className="divide-y divide-line">
                {(Object.keys(KIND_META) as PrizeKind[]).map((k) => {
                  const m = KIND_META[k];
                  const seg = SEGMENTS.find((s) => s.kind === k)!;
                  return (
                    <div
                      key={k}
                      className="group flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-paper"
                    >
                      <span
                        className="h-6 w-6 shrink-0 border-2 border-ink transition-transform group-hover:-rotate-12"
                        style={{ background: m.color }}
                      />
                      <span className="w-24 shrink-0 font-mono text-[11px] font-extrabold tracking-wider">
                        {m.tag}
                      </span>
                      <div className="h-2.5 flex-1 overflow-hidden border border-ink/20 bg-paper">
                        <div
                          className="h-full transition-all duration-700 group-hover:brightness-110"
                          style={{ width: `${seg.odds}%`, background: m.color }}
                        />
                      </div>
                      <span className="w-10 shrink-0 text-right font-mono text-[11px] font-extrabold text-ink/70">
                        {seg.odds}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* кнопка запуска */}
            <div key={shake} className={shake ? "animate-shake" : ""}>
              <button
                onClick={spin}
                disabled={spinning}
                className={`group shadow-press relative flex h-[68px] w-full items-center justify-center gap-3 overflow-hidden border-2 border-ink px-6 font-display text-lg font-extrabold tracking-wide text-white transition-all duration-150 ${
                  spinning
                    ? "cursor-wait bg-ink"
                    : buttonDisabled
                      ? "cursor-not-allowed bg-ink/70 grayscale"
                      : "bg-brand hover:-translate-y-0.5 hover:bg-brand-dark active:translate-x-[5px] active:translate-y-[5px] active:shadow-none"
                }`}
              >
                {spinning ? (
                  <>
                    <GearIcon size={22} className="animate-spin-slow text-brand" />
                    РАСКРУТКА БАРАБАНА…
                  </>
                ) : cooldown > 0 ? (
                  <>
                    <ClockIcon size={22} />
                    ПЕРЕЗАРЯДКА · {cooldown} С
                  </>
                ) : (
                  <>
                    <BoltIcon size={22} className="text-hi transition-transform group-hover:rotate-12" />
                    ЗАПУСТИТЬ БАРАБАН
                    <ArrowRightIcon size={22} className="transition-transform group-hover:translate-x-1.5" />
                  </>
                )}
                {cooldown > 0 && !spinning && (
                  <span
                    className="absolute bottom-0 left-0 h-1.5 bg-hi transition-all duration-1000 ease-linear"
                    style={{ width: `${(cooldown / COOLDOWN_S) * 100}%` }}
                  />
                )}
              </button>
              <p className="mt-2.5 flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.18em] text-ink/45">
                <span className="inline-block h-1.5 w-1.5 bg-brand" />
                {result
                  ? "ПРИЗ ЗАФИКСИРОВАН — КОД НА ПАНЕЛИ СПРАВА"
                  : spinning
                    ? `ЦИКЛ ${SPIN_MS / 1000} С · НЕ ПРЕРЫВАТЬ`
                    : "ОДИН ЗАПУСК НА СЕАНС ДИАГНОСТИКИ"}
              </p>
            </div>

            {/* журнал сессии */}
            <div className="shadow-press-brand border-2 border-ink bg-ink text-white">
              <div className="flex items-center justify-between border-b border-white/15 px-4 py-2.5">
                <span className="flex items-center gap-2 font-mono text-[10px] font-extrabold tracking-[0.22em] text-white/70">
                  <Led color="#FE5000" />
                  ЖУРНАЛ СЕССИИ
                </span>
                <span className="font-mono text-[10px] font-bold text-white/35">
                  ЗАПИСЕЙ: {log.length}
                </span>
              </div>
              <div className="min-h-[132px] px-4 py-3 font-mono text-[11.5px] leading-[1.9]">
                {log.length === 0 ? (
                  <p className="text-white/35">
                    &gt; ОЖИДАНИЕ ПЕРВОГО ЗАПУСКА
                    <span className="animate-caret text-brand">▊</span>
                  </p>
                ) : (
                  log.map((e) => (
                    <div key={e.id} className="flex flex-wrap items-center gap-x-2">
                      <span className="text-white/35">[{e.time}]</span>
                      <span className="text-white/60">БИЛЕТ №{e.ticket}</span>
                      <span className="text-white/35">→</span>
                      <span
                        className="px-1.5 py-px text-[10px] font-extrabold tracking-widest"
                        style={{
                          background: e.color === "#0B0D10" ? "#FFB800" : e.color,
                          color:
                            e.color === "#FFB800" || e.color === "#FFFFFF" ? "#0B0D10" : "#FFFFFF",
                        }}
                      >
                        {e.tag}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* -------- СТЕНД С БАРАБАНОМ -------- */}
          <div className="lg:col-span-7">
            <div className="shadow-press relative border-2 border-ink bg-white">
              <div className="flex items-center justify-between gap-3 border-b-2 border-ink px-5 py-3">
                <span className="flex items-center gap-2.5">
                  <ScanIcon size={19} className="text-steel" />
                  <span className="font-display text-[13px] font-extrabold uppercase tracking-tight text-ink">
                    Сектор вращения <span className="text-brand">// WHEEL-07</span>
                  </span>
                </span>
                <span className="flex items-center gap-2 font-mono text-[10px] font-extrabold tracking-[0.2em] text-ink/50">
                  <Led color={spinning ? "#FE5000" : "#FFB800"} />
                  {spinning ? "ВРАЩЕНИЕ" : result ? "ГОТОВО" : "ОЖИДАНИЕ"}
                </span>
              </div>
              <div className="caution-thin h-1.5 opacity-80" />

              {/* зона барабана */}
              <div className="bg-dots relative px-6 pb-8 pt-10 md:px-10">
                <span className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rotate-90 font-mono text-[10px] font-extrabold tracking-[0.4em] text-ink/25 xl:block">
                  ИСПЫТАТЕЛЬНЫЙ СТЕНД · ДОПУСК 20%
                </span>
                <div
                  className={
                    spinning
                      ? "scale-[1.015] transition-transform duration-700"
                      : "transition-transform duration-700"
                  }
                >
                  <Wheel command={command} spinning={spinning} onSpinEnd={onSpinEnd} />
                </div>
              </div>

              {/* панель результата */}
              <div className="border-t-2 border-ink">
                {!result ? (
                  <div className="flex items-center justify-center gap-3 px-6 py-6">
                    <span className="h-px flex-1 bg-line" />
                    <p className="font-mono text-[11px] font-bold tracking-[0.16em] text-ink/40">
                      {spinning
                        ? ">>> УКАЗАТЕЛЬ ВЫБИРАЕТ СЕКТОР <<<"
                        : "► НАЖМИТЕ «ЗАПУСТИТЬ БАРАБАН» — УКАЗАТЕЛЬ СДЕЛАЕТ ОСТАЛЬНОЕ"}
                    </p>
                    <span className="h-px flex-1 bg-line" />
                  </div>
                ) : (
                  <div className="animate-pop relative overflow-hidden">
                    <div
                      className="absolute inset-y-0 left-0 w-2.5"
                      style={{
                        background: meta!.color === "#0B0D10" ? "#16191F" : meta!.color,
                      }}
                    />
                    <div className="grid gap-6 px-6 py-6 md:grid-cols-[1fr_auto] md:items-center md:px-8">
                      <div>
                        <p className="mb-1.5 font-mono text-[10px] font-extrabold tracking-[0.22em] text-ink/45">
                          БИЛЕТ №{result.ticket} · {result.time} · СЕКТОР ЗАФИКСИРОВАН
                        </p>
                        <h3 className="font-display text-[26px] font-black leading-none tracking-tight text-ink md:text-[32px]">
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
                            className={`shadow-press-sm flex items-center gap-2 border-2 border-ink px-4 py-2.5 font-mono text-[11px] font-extrabold tracking-[0.18em] transition-all active:translate-x-[3px] active:translate-y-[3px] active:shadow-none ${
                              copied
                                ? "bg-steel text-white"
                                : "bg-hi text-ink hover:brightness-95"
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
                      <div className="relative hidden h-full min-h-[110px] items-center justify-center md:flex">
                        <div
                          className="animate-stamp border-[3px] px-4 py-2 text-center"
                          style={{
                            borderColor: meta!.color === "#0B0D10" ? "#16191F" : meta!.color,
                          }}
                        >
                          <p
                            className="font-display text-xl font-black tracking-tight"
                            style={{
                              color: meta!.color === "#0B0D10" ? "#16191F" : meta!.color,
                            }}
                          >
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

            {/* мини-статистика под стендом */}
            <div className="mt-5 grid grid-cols-3 gap-3">
              {[
                {
                  k: "ВРАЩЕНИЙ",
                  v: String(log.length).padStart(2, "0"),
                  sub: "за сессию",
                  icon: <RestartIcon size={15} />,
                  hot: false,
                },
                {
                  k: "ЛУЧШИЙ ПРИЗ",
                  v: bestTag,
                  sub: "за сессию",
                  icon: <PercentIcon size={15} />,
                  hot: false,
                },
                {
                  k: "ПЕРЕЗАРЯДКА",
                  v: cooldown > 0 ? `${cooldown} С` : "OK",
                  sub: cooldown > 0 ? "идёт отсчёт" : "стенд готов",
                  icon: <ClockIcon size={15} />,
                  hot: cooldown > 0,
                },
              ].map((s) => (
                <div
                  key={s.k}
                  className="shadow-press-sm group border-2 border-ink bg-white px-3.5 py-3 transition-transform hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between text-steel">
                    <span className="font-mono text-[9px] font-extrabold tracking-[0.2em] text-ink/45">
                      {s.k}
                    </span>
                    {s.icon}
                  </div>
                  <p
                    className={`mt-1 font-display font-black leading-none ${
                      s.k === "ЛУЧШИЙ ПРИЗ" ? "text-[15px]" : "text-xl"
                    } ${s.hot ? "text-brand" : "text-ink"}`}
                  >
                    {s.v}
                  </p>
                  <p className="mt-1 font-mono text-[9px] font-bold uppercase tracking-wider text-ink/35">
                    {s.sub}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* ============ ЛЕНТА ============ */}
      <LiveTicker items={feed} />

      {/* ============ РЕЕСТР ПРИЗОВ ============ */}
      <section className="relative z-10 mx-auto max-w-6xl px-5 pb-14 pt-16 md:px-8">
        <Reveal>
          <div className="mb-8 flex items-end justify-between gap-6 border-b-4 border-steel pb-4">
            <div>
              <p className="mb-2 flex items-center gap-2 font-mono text-[11px] font-extrabold tracking-[0.24em] text-steel">
                <LedgerIcon size={16} />
                ДОКУМЕНТ 07-Б
              </p>
              <h2 className="font-display text-3xl font-black uppercase tracking-tight text-ink md:text-4xl">
                Реестр призов
              </h2>
            </div>
            <p className="hidden max-w-xs text-right font-mono text-[10px] font-bold leading-relaxed tracking-wider text-ink/40 md:block">
              ВСЕ СЕКТОРА ВЫИГРЫШНЫЕ.
              <br />
              ВЫДАЧА КОДА — МГНОВЕННАЯ.
            </p>
          </div>
        </Reveal>

        <div>
          {(Object.keys(KIND_META) as PrizeKind[]).map((k, i) => {
            const m = KIND_META[k];
            const seg = SEGMENTS.find((s) => s.kind === k)!;
            return (
              <Reveal key={k} delay={i * 90}>
                <div className="grid grid-cols-[16px_1fr] gap-x-4">
                  <div className="relative">
                    {i < 3 && (
                      <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-ink/15" />
                    )}
                    <span
                      className="absolute left-1/2 top-7 h-4 w-4 -translate-x-1/2 rotate-45 border-2 border-ink"
                      style={{ background: m.color }}
                    />
                  </div>
                  <div className="group shadow-press-sm mb-4 border-2 border-ink bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-press md:flex md:items-center md:gap-6 md:p-6">
                    <div className="mb-3 flex items-center gap-3 md:mb-0 md:w-56 md:shrink-0">
                      <span
                        className="flex h-12 w-12 shrink-0 items-center justify-center border-2 border-ink font-display text-sm font-black transition-transform duration-300 group-hover:-rotate-6"
                        style={{ background: m.color, color: m.text }}
                      >
                        {k === "diag" ? "0₽" : m.tag.replace("−", "")}
                      </span>
                      <div>
                        <h3 className="font-display text-lg font-extrabold leading-tight tracking-tight text-ink">
                          {m.label}
                        </h3>
                        <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-ink/40">
                          СЕКТОРА ×2
                        </p>
                      </div>
                    </div>
                    <p className="mb-4 flex-1 text-sm font-medium leading-relaxed text-ink/60 md:mb-0">
                      {seg.note}.
                    </p>
                    <div className="flex items-center gap-4 md:w-48 md:shrink-0">
                      <div className="h-3 flex-1 border border-ink/25 bg-paper">
                        <div
                          className="h-full transition-all duration-700"
                          style={{ width: `${seg.odds}%`, background: m.color }}
                        />
                      </div>
                      <span className="font-mono text-sm font-extrabold text-ink">{seg.odds}%</span>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ============ РЕГЛАМЕНТ ============ */}
      <section className="relative z-10 border-y-2 border-ink bg-white/70 py-16 backdrop-blur-[2px]">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <Reveal>
            <div className="mb-12 flex items-center gap-4">
              <WrenchIcon size={24} className="text-brand" />
              <h2 className="font-display text-3xl font-black uppercase tracking-tight text-ink md:text-4xl">
                Регламент выдачи
              </h2>
              <span className="dash-conveyor mt-2 hidden flex-1 opacity-30 md:block" />
            </div>
          </Reveal>
          <div className="grid gap-10 md:grid-cols-3 md:gap-8">
            {[
              {
                n: "01",
                t: "Запуск стенда",
                d: "Жмёте «ЗАПУСТИТЬ БАРАБАН». Механизм раскручивается — указатель проходит все 8 секторов.",
                icon: <BoltIcon size={20} />,
              },
              {
                n: "02",
                t: "Фиксация сектора",
                d: "Указатель останавливается на призовом секторе. Система печатает билет и генерирует промокод.",
                icon: <ScanIcon size={20} />,
              },
              {
                n: "03",
                t: "Применение на посту",
                d: "Называете код мастеру-приёмщику в любом сервисе FIT SERVICE — скидка попадает в заказ-наряд.",
                icon: <WrenchIcon size={20} />,
              },
            ].map((s, i) => (
              <Reveal key={s.n} delay={i * 130}>
                <div className="group relative">
                  <span
                    className="pointer-events-none absolute -top-9 right-0 font-display text-[88px] font-black leading-none text-transparent transition-colors duration-300 group-hover:text-brand/10"
                    style={{ WebkitTextStroke: "2px rgba(11,13,16,0.18)" }}
                  >
                    {s.n}
                  </span>
                  <div className="shadow-press-sm mb-4 flex h-12 w-12 items-center justify-center border-2 border-ink bg-ink text-hi transition-all duration-200 group-hover:bg-brand group-hover:text-white">
                    {s.icon}
                  </div>
                  <h3 className="mb-2 font-display text-xl font-extrabold tracking-tight text-ink">
                    {s.t}
                  </h3>
                  <p className="max-w-xs text-sm font-medium leading-relaxed text-ink/60">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ СЧЁТЧИКИ ============ */}
      <section className="relative z-10 mx-auto max-w-6xl px-5 py-16 md:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          <CounterBox
            target={12480}
            label="ВРАЩЕНИЙ ЗА НЕДЕЛЮ"
            sub="по всей сети"
            color="#FE5000"
            delay={0}
          />
          <CounterBox
            target={3902}
            label="ПРИЗОВ ВЫДАНО"
            sub="кодов активировано"
            color="#0762C8"
            delay={120}
          />
          <CounterBox
            target={40}
            label="ПУНКТОВ ДИАГНОСТИКИ"
            sub="в бесплатном чеке"
            color="#FFB800"
            delay={240}
          />
        </div>
      </section>

      {/* ============ ПОДВАЛ ============ */}
      <footer className="relative z-10">
        <div className="caution-thin h-2" />
        <div className="flex flex-col items-start justify-between gap-2 bg-ink px-5 py-4 font-mono text-[10px] font-bold tracking-[0.18em] text-white/50 md:flex-row md:items-center md:px-8">
          <span className="text-white">FIT SERVICE © 2026 — ЦЕХ ЛОЯЛЬНОСТИ</span>
          <span>БАРАБАН v1.3.7 // СБОРКА STABLE</span>
          <span>АКЦИЯ НЕ ЯВЛЯЕТСЯ ПУБЛИЧНОЙ ОФЕРТОЙ</span>
        </div>
      </footer>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function CounterBox({
  target,
  label,
  sub,
  color,
  delay,
}: {
  target: number;
  label: string;
  sub: string;
  color: string;
  delay: number;
}) {
  const { ref, shown } = useReveal();
  const val = useCountUp(target, shown, 1500 + delay);
  return (
    <div
      ref={ref}
      className={`reveal ${shown ? "is-in" : ""} shadow-press group border-2 border-ink bg-white px-6 py-6 transition-transform hover:-translate-y-1`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div
        className="mb-3 h-1.5 w-10 transition-all duration-500 group-hover:w-20"
        style={{ background: color }}
      />
      <p className="font-display text-4xl font-black tracking-tight text-ink tabular-nums md:text-5xl">
        {val.toLocaleString("ru-RU")}
      </p>
      <p className="mt-2 font-mono text-[10px] font-extrabold tracking-[0.22em] text-ink/60">
        {label}
      </p>
      <p className="mt-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ink/35">
        {sub}
      </p>
    </div>
  );
}
