/**
 * Abr naqshi: atlas va adras gazlamalarining bulutsimon naqshi.
 *
 * Har bir "seed" (masalan, maqola manzili) doim bir xil naqsh beradi. Asl
 * matodagidek naqsh tik iplardan yig'iladi: har bir ip alohida bo'yaladi va
 * qo'shnisidan biroz siljiydi, shuning uchun shakllarning cheti patli chiqadi.
 */

const DYES = {
  paxta: "#ffffff",
  nil: "#1f2c80",
  anor: "#c4183f",
  zafaron: "#f7b518",
  feruza: "#12939a",
} as const;

type Dye = keyof typeof DYES;

// Medalyon halqalari ichkaridan tashqariga, oxirgisi mato foni.
const COLORWAYS: Dye[][] = [
  ["anor", "paxta", "nil", "zafaron", "anor", "paxta", "nil"],
  ["zafaron", "nil", "paxta", "anor", "zafaron", "paxta", "anor"],
  ["paxta", "anor", "zafaron", "nil", "paxta", "feruza", "nil"],
  ["nil", "zafaron", "anor", "paxta", "feruza", "nil", "zafaron"],
  ["anor", "zafaron", "paxta", "nil", "paxta", "anor", "feruza"],
  ["feruza", "paxta", "anor", "zafaron", "nil", "anor", "paxta"],
  ["nil", "paxta", "feruza", "zafaron", "paxta", "nil", "anor"],
];

export type Cloth = {
  width: number;
  height: number;
  /** Bitta ip eni. */
  thread: number;
  /** Medalyon ustunlari orasidagi masofa. */
  repeat: number;
  /** Ochilganda iplar joyiga siljib kelsinmi. */
  animated?: boolean;
};

/** Matndan takrorlanuvchi tasodifiy sonlar (mulberry32). */
function random(seed: string): () => number {
  let state = 2166136261;
  for (const char of seed) {
    state = Math.imul(state ^ char.codePointAt(0)!, 16777619);
  }
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Markazdan "masofa": romb, bodom, anor va yulduz shakllari aralashmasi. */
function medallion(rand: () => number) {
  const romb = rand() ** 2;
  const bodom = rand() ** 2;
  const anor = rand() ** 2;
  const total = romb + bodom + anor;
  const petals = 2 + Math.floor(rand() * 7);
  const depth = rand() * 0.13;
  return (u: number, v: number) => {
    const x = Math.abs(u);
    const y = Math.abs(v);
    const shape =
      (romb * (x + y) + bodom * (x + y * y) + anor * Math.hypot(x, y)) / total;
    const petal = Math.cos(petals * Math.atan2(x, y)) * Math.min(1, shape * 2);
    return shape - depth * petal;
  };
}

export function weave(seed: string, cloth: Cloth): string {
  const { width, height, thread, repeat, animated } = cloth;
  const rand = random(seed);

  const rings = COLORWAYS[Math.floor(rand() * COLORWAYS.length)];
  const ground = rings[rings.length - 1];
  const main = medallion(rand);
  const side = medallion(rand);
  const drop = repeat * (1.15 + rand() * 0.75);
  const ringSize = 0.14 + rand() * 0.04;
  const margin = animated ? Math.round(height * 0.3) : 0;

  const dyeAt = (x: number, y: number): Dye => {
    const column = Math.round(x / repeat);
    const u = (x - column * repeat) / (repeat / 2);
    const shifted = y + (column % 2 ? drop / 2 : 0);
    const v = (shifted - Math.round(shifted / drop) * drop) / (drop / 2);
    const ring = Math.max(0, Math.floor(main(u, v) / ringSize));
    if (ring < rings.length - 1) return rings[ring];

    // Ustunlar chegarasidagi kichik gul. Qo'shni ustun yarim qadam siljigani
    // uchun gul har yarim qadamda takrorlanadi, aks holda chegarada kesiladi.
    const edge = Math.min(Math.abs(v), 1 - Math.abs(v));
    const flower = side((1 - Math.abs(u)) * 1.9, edge * 1.9);
    if (flower < 0.2) return rings[1];
    if (flower < 0.42) return rings[0];
    return ground;
  };

  // Ko'p iplar ozgina, ayrimlari uzoqroq siljiydi: chet shundan patli bo'ladi.
  const slip = () => (rand() * 2 - 1) ** 3 * repeat * 0.06;

  const threads: string[] = [];
  const step = 2;
  let drift = 0;
  for (let x = 0; x < width; x += thread) {
    drift = drift * 0.5 + slip();
    const sample = (y: number) =>
      dyeAt(x + thread / 2 - width / 2, y + drift - height / 2);

    const paths = new Map<Dye, string>();
    let top = -margin;
    let dye = sample(top);
    for (let y = top + step; y <= height + margin; y += step) {
      const last = y + step > height + margin;
      const next = sample(y);
      if (next === dye && !last) continue;
      const bottom = last ? height + margin : Math.round(y + slip());
      if (bottom > top) {
        const bar = `M${x} ${top}h${thread}v${bottom - top}h-${thread}z`;
        paths.set(dye, (paths.get(dye) ?? "") + bar);
        top = bottom;
      }
      dye = next;
    }

    let bars = "";
    for (const [color, path] of paths) {
      if (color !== ground) bars += `<path fill="${DYES[color]}" d="${path}"/>`;
    }
    const away = Math.round((rand() * 2 - 1) * margin);
    threads.push(animated ? `<g style="--y:${away}px">${bars}</g>` : bars);
  }

  const style = animated
    ? "<style>g{animation:t 1.6s cubic-bezier(.2,.8,.2,1)}" +
      "@keyframes t{from{transform:translateY(var(--y))}}" +
      "@media(prefers-reduced-motion:reduce){g{animation:none}}</style>"
    : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" ` +
    `width="${width}" height="${height}" shape-rendering="crispEdges">` +
    `${style}<rect width="${width}" height="${height}" fill="${DYES[ground]}"/>` +
    `${threads.join("")}</svg>`
  );
}
