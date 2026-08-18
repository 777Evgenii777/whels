export type PrizeKind = "diag" | "d10" | "d15" | "d20";

export interface Segment {
  kind: PrizeKind;
  big: string;
  small: string;
  title: string;
  tag: string;
  color: string;
  textColor: string;
  odds: number;
  note: string;
}

export const KIND_META: Record<
  PrizeKind,
  { label: string; tag: string; color: string; text: string }
> = {
  diag: { label: "Бесплатная диагностика", tag: "0 ₽", color: "#FE5000", text: "#FFFFFF" },
  d10: { label: "Скидка 10%", tag: "−10%", color: "#0762C8", text: "#FFFFFF" },
  d15: { label: "Скидка 15%", tag: "−15%", color: "#FFB800", text: "#0B0D10" },
  d20: { label: "Скидка 20%", tag: "−20%", color: "#0B0D10", text: "#FFFFFF" },
};

export const SEGMENTS: Segment[] = [
  {
    kind: "diag",
    big: "0%",
    small: "ДИАГНОСТИКА",
    title: "Бесплатная диагностика",
    tag: "ДИАГНОСТИКА",
    color: "#FE5000",
    textColor: "#FFFFFF",
    odds: 40,
    note:
      "Комплекс из 40 пунктов: подвеска, тормозная система, двигатель, жидкости и электрика — бесплатно при любом ремонте в день обращения",
  },
  {
    kind: "d10",
    big: "10%",
    small: "СКИДКА",
    title: "Скидка 10%",
    tag: "СКИДКА −10%",
    color: "#0762C8",
    textColor: "#FFFFFF",
    odds: 30,
    note:
      "Минус 10% на работы и запчасти по заказ-наряду в любом сервисе сети FIT SERVICE",
  },
  {
    kind: "d15",
    big: "15%",
    small: "СКИДКА",
    title: "Скидка 15%",
    tag: "СКИДКА −15%",
    color: "#FFB800",
    textColor: "#0B0D10",
    odds: 20,
    note:
      "Минус 15% на работы и запчасти по заказ-наряду в любом сервисе сети FIT SERVICE",
  },
  {
    kind: "d20",
    big: "20%",
    small: "СКИДКА",
    title: "Скидка 20%",
    tag: "СКИДКА −20%",
    color: "#0B0D10",
    textColor: "#FFFFFF",
    odds: 10,
    note:
      "Максимальный приз барабана: минус 20% на работы и запчасти по заказ-наряду",
  },
  {
    kind: "diag",
    big: "0%",
    small: "ДИАГНОСТИКА",
    title: "Бесплатная диагностика",
    tag: "ДИАГНОСТИКА",
    color: "#FE5000",
    textColor: "#FFFFFF",
    odds: 40,
    note:
      "Комплекс из 40 пунктов: подвеска, тормозная система, двигатель, жидкости и электрика — бесплатно при любом ремонте в день обращения",
  },
  {
    kind: "d10",
    big: "10%",
    small: "СКИДКА",
    title: "Скидка 10%",
    tag: "СКИДКА −10%",
    color: "#0762C8",
    textColor: "#FFFFFF",
    odds: 30,
    note:
      "Минус 10% на работы и запчасти по заказ-наряду в любом сервисе сети FIT SERVICE",
  },
  {
    kind: "d15",
    big: "15%",
    small: "СКИДКА",
    title: "Скидка 15%",
    tag: "СКИДКА −15%",
    color: "#FFB800",
    textColor: "#0B0D10",
    odds: 20,
    note:
      "Минус 15% на работы и запчасти по заказ-наряду в любом сервисе сети FIT SERVICE",
  },
  {
    kind: "d20",
    big: "20%",
    small: "СКИДКА",
    title: "Скидка 20%",
    tag: "СКИДКА −20%",
    color: "#0B0D10",
    textColor: "#FFFFFF",
    odds: 10,
    note:
      "Максимальный приз барабана: минус 20% на работы и запчасти по заказ-наряду",
  },
];

export const SEG_DEG = 360 / SEGMENTS.length;

export function drawSegment(): number {
  const weights = SEGMENTS.map((s) => s.odds);
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r <= 0) return i;
  }
  return weights.length - 1;
}

const CODE_ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function makePromoCode(kind: PrizeKind): string {
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += CODE_ALPHA[Math.floor(Math.random() * CODE_ALPHA.length)];
  }
  if (kind === "diag") return `FIT-DIAG-${suffix}`;
  const num = kind === "d10" ? "10" : kind === "d15" ? "15" : "20";
  return `FIT-${num}-${suffix}`;
}

export function makeTicketId(): string {
  return `${Math.floor(100000 + Math.random() * 900000)}`;
}

export function timeStamp(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
}

/* ---------- live-лента последних выигрышей ---------- */

const CARS = [
  "КИА РИО",
  "ХЁНДАЙ СОЛЯРИС",
  "ЛАДА ВЕСТА",
  "ФОЛЬКСВАГЕН ПОЛО",
  "ШКОДА РАПИД",
  "ТОЙОТА КАМРИ",
  "РЕНО ДАСТЕР",
  "ФОРД ФОКУС",
  "НИССАН КАШКАЙ",
  "ШЕВРОЛЕ КРУЗ",
  "МИЦУБИСИ АУТЛЕНДЕР",
  "ГРЕЙТ ВОЛЛ ХАВАЛ",
];

export interface FeedItem {
  id: number;
  ago: string;
  mask: string;
  prize: string;
  color: string;
  kind: PrizeKind;
}

function randomPlate(): string {
  const letters = "АВЕКМНОРСТУХ";
  const pick = () => letters[Math.floor(Math.random() * letters.length)];
  const region = ["77", "99", "177", "23", "66", "78"][Math.floor(Math.random() * 6)];
  return `${pick()}${Math.floor(100 + Math.random() * 900)}${pick()}${pick()} ${region}`;
}

export function useNow(): string {
  return timeStamp().slice(0, 5);
}

export function makeFeedItem(fresh: boolean, fixedIndex?: number): FeedItem {
  const index = fixedIndex ?? drawSegment();
  const seg = SEGMENTS[index];
  const minutesAgo = fresh ? 0 : 1 + Math.floor(Math.random() * 55);
  return {
    id: Date.now() + Math.random(),
    ago: fresh ? "только что" : `${minutesAgo} мин назад`,
    mask: `${CARS[Math.floor(Math.random() * CARS.length)]} · ${randomPlate()}`,
    prize: seg.kind === "diag" ? "ДИАГНОСТИКА 0 ₽" : `СКИДКА ${seg.big}`,
    color: seg.color,
    kind: seg.kind,
  };
}

export function seedFeed(n: number): FeedItem[] {
  const items = Array.from({ length: n }, () => makeFeedItem(false));
  return items.sort((a, b) => (a.ago < b.ago ? -1 : 1));
}
