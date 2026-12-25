import { benchmark } from '../data/benchmark';
import gaRows from '../data/ga.json';
import breastCancer from '../data/breast-cancer.json';
import type { Formation, Frame } from './engine';

export type FormationId = 'map' | 'esg' | 'cordon' | 'genomics' | 'guardian' | 'evolution';

/** Paper positions from a UMAP projection of the corpus embeddings, in the unit square. */
export type PaperMap = { n: number; x: Float32Array; y: Float32Array; group: Uint8Array };

export function decodeMap(buf: ArrayBuffer): PaperMap {
  const n = buf.byteLength / 5;
  const raw = new Int16Array(buf, 0, n * 2);
  const x = new Float32Array(n);
  const y = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    x[i] = raw[i] / 30000;
    y[i] = raw[n + i] / 30000;
  }
  return { n, x, y, group: new Uint8Array(buf, n * 4, n) };
}

/** Topic group to colour slot: microbes and viruses, cells and disease, genomes. */
export const GROUP_SLOT = [3, 1, 2];

const noise = (i: number, k = 1) => {
  const v = Math.sin(i * 12.9898 * k + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

function blank(n: number, frame: Frame): Formation {
  return { a: new Float32Array(n * 4), c: new Float32Array(n), f: new Float32Array(n), frame };
}

/** Largest square centred in a frame. */
export function square(fr: Frame): Frame {
  const s = Math.min(fr.w, fr.h);
  return { x: fr.x + (fr.w - s) / 2, y: fr.y + (fr.h - s) / 2, w: s, h: s };
}

function map(m: PaperMap, fr: Frame): Formation {
  const out = blank(m.n, fr);
  const size = Math.max(1.9, Math.min(3.1, fr.w / 260));
  for (let i = 0; i < m.n; i++) {
    out.a.set([fr.x + m.x[i] * fr.w, fr.y + m.y[i] * fr.h, size, 0.92], i * 4);
    out.c[i] = GROUP_SLOT[m.group[i]];
  }
  return out;
}

export const BREAST_CANCER_HITS = breastCancer.length;

function genomics(m: PaperMap, fr: Frame): Formation {
  const out = map(m, fr);
  const size = out.a[2];
  const hits = new Set(breastCancer);
  for (let i = 0; i < m.n; i++) {
    const hit = hits.has(i);
    out.c[i] = hit ? 2 : 0;
    out.a[i * 4 + 2] = hit ? size * 2.6 : size * 0.9;
    out.a[i * 4 + 3] = hit ? 1 : 0.42;
  }
  return out;
}

/** Shared by the point bars and their HTML labels. */
export const BARS = { left: 0.37, right: 0.93 };

function esg(m: PaperMap, fr: Frame): Formation {
  const out = blank(m.n, fr);
  const rowH = fr.h / benchmark.length;
  const thick = Math.min(24, rowH * 0.6);
  const x0 = fr.x + fr.w * BARS.left;
  const span = fr.w * (BARS.right - BARS.left);
  const total = benchmark.reduce((s, r) => s + r.score, 0) * span;
  const lanes = Math.max(3, Math.round(thick / Math.sqrt((thick * total) / m.n)));
  const step = (total * lanes) / m.n;
  const size = Math.min((thick / lanes) * 0.86, 4);
  // Papers near the top of the map settle in the top bars, so the morph reads as one sweep.
  const order = Array.from({ length: m.n }, (_, i) => i).sort((p, q) => m.y[p] - m.y[q]);
  let k = 0;
  benchmark.forEach((row, r) => {
    const cy = fr.y + rowH * (r + 0.5);
    const cols = Math.round((row.score * span) / step);
    for (let c = 0; c < cols; c++) {
      for (let l = 0; l < lanes && k < m.n; l++, k++) {
        const i = order[k];
        out.a.set([x0 + (c + 0.5) * step, cy + (l - (lanes - 1) / 2) * (thick / lanes), size, row.tuned ? 1 : 0.62], i * 4);
        out.c[i] = r === 0 ? 2 : row.tuned ? 1 : 0;
      }
    }
  });
  for (; k < m.n; k++) out.a.set([x0, fr.y + rowH / 2, 0, 0], order[k] * 4);
  return out;
}

/** Fractions of the frame width where the three detector stages stand. */
export const GATES = [0.3, 0.52, 0.74];

function cordon(m: PaperMap, fr: Frame): Formation {
  const out = blank(m.n, fr);
  for (let i = 0; i < m.n; i++) {
    const r = noise(i);
    const hostile = r < 0.17;
    const lane = noise(i, 2);
    const y = fr.y + fr.h * (0.04 + 0.92 * lane);
    out.a.set([fr.x + fr.w * noise(i, 3), y, hostile ? 3 : 2.1, hostile ? 1 : 0.6], i * 4);
    out.c[i] = hostile ? 3 : 1;
    out.f[i] = hostile ? (r < 0.08 ? GATES[0] : r < 0.135 ? GATES[1] : GATES[2]) : -1;
  }
  return out;
}

export type Candidate = { gen: number; model: number; rmse: number; sharpe: number; fitness: number };
export const MODELS = ['Random forest', 'XGBoost', 'Neural network'];
export const MODEL_SLOT = [1, 2, 3];
/** The few candidates below the axis floor are left out of the plot; the caption says so. */
export const FIT = { min: -0.4, max: 1.8 };
const all: Candidate[] = (gaRows as number[][]).map(([gen, model, rmse, sharpe, fitness]) => ({ gen, model, rmse, sharpe, fitness }));
export const candidates = all.filter((c) => c.fitness >= FIT.min);
export const hiddenCandidates = all.length - candidates.length;

export function candidateXY(c: Candidate, i: number, fr: Frame) {
  const slot = fr.w / 21;
  return {
    x: fr.x + slot * (c.gen + 0.5) + (noise(i, 5) - 0.5) * slot * 0.62,
    y: fr.y + fr.h * (1 - (c.fitness - FIT.min) / (FIT.max - FIT.min)),
  };
}

function evolution(m: PaperMap, fr: Frame): Formation {
  const out = blank(m.n, fr);
  const per = m.n / candidates.length;
  const radius = Math.max(3.4, Math.min(6.2, fr.w / 120));
  const order = Array.from({ length: m.n }, (_, i) => i).sort((p, q) => m.x[p] - m.x[q]);
  const byGen = candidates.map((c, i) => ({ c, i })).sort((p, q) => p.c.gen - q.c.gen);
  for (let k = 0; k < m.n; k++) {
    const slot = Math.min(byGen.length - 1, Math.floor(k / per));
    const { c, i } = byGen[slot];
    const p = candidateXY(c, i, fr);
    const j = k - slot * per;
    const rr = radius * Math.sqrt((j + 0.5) / per);
    const th = j * 2.39996;
    out.a.set([p.x + rr * Math.cos(th), p.y + rr * Math.sin(th), radius * 0.42, 0.95], order[k] * 4);
    out.c[order[k]] = MODEL_SLOT[c.model];
  }
  return out;
}

/** Detection box, in fractions of the frame, shared with its HTML label. */
export const BOX = { x: 0.17, y: 0.46, w: 0.17, h: 0.36 };

function guardian(m: PaperMap, fr: Frame): Formation {
  const out = blank(m.n, fr);
  const W = fr.w;
  const H = fr.h;
  const vx = 0.56;
  const vy = 0.16;
  for (let i = 0; i < m.n; i++) {
    const part = i / m.n;
    const a = noise(i);
    const b = noise(i, 2);
    const d = noise(i, 3);
    let x = 0;
    let y = 0;
    let slot = 0;
    let size = 1.9;
    let al = 0.5;
    if (part < 0.24) {
      // The bag: body, two straps, handle and wheels.
      slot = 2;
      size = 2.5;
      al = 1;
      const bw = 0.12;
      const bh = 0.24;
      const bx = BOX.x + (BOX.w - bw) / 2;
      const by = BOX.y + 0.085;
      if (d < 0.86) {
        x = bx + a * bw;
        y = by + b * bh;
        const strap = Math.abs((x - bx) / bw - 0.28) < 0.035 || Math.abs((x - bx) / bw - 0.72) < 0.035;
        if (strap) al = 0.12;
      } else if (d < 0.96) {
        const side = a < 0.36 ? 0 : a < 0.72 ? 1 : 2;
        x = side === 2 ? bx + bw * (0.3 + 0.4 * b) : bx + bw * (side ? 0.7 : 0.3);
        y = side === 2 ? by - 0.055 : by - 0.055 * b;
      } else {
        x = bx + bw * (a < 0.5 ? 0.2 : 0.8) + (b - 0.5) * 0.014;
        y = by + bh + 0.008 + noise(i, 4) * 0.012;
      }
    } else if (part < 0.33) {
      // Someone walking away down the platform.
      slot = 1;
      size = 2;
      al = 0.95;
      const px = 0.565;
      const py = 0.3;
      const s = 0.27;
      const asp = H / W;
      if (d < 0.13) {
        const r = 0.055 * Math.sqrt(a);
        x = px + r * Math.cos(b * 6.283) * s * asp;
        y = py + 0.06 * s + r * Math.sin(b * 6.283) * s;
      } else if (d < 0.6) {
        x = px + (a - 0.5) * (0.25 - 0.06 * b) * s * asp;
        y = py + (0.135 + 0.4 * b) * s;
      } else {
        const leg = a < 0.5 ? -1 : 1;
        x = px + (leg * (0.03 + 0.11 * b) + (noise(i, 4) - 0.5) * 0.075) * s * asp;
        y = py + (0.53 + 0.47 * b) * s;
      }
    } else if (part < 0.53) {
      // Two round columns, shaded from one side.
      const near = a < 0.66;
      const cx = near ? 0.82 : 0.69;
      const cw = near ? 0.105 : 0.05;
      const top = 0;
      const bot = near ? 0.64 : 0.4;
      const u = Math.pow(b, 1.7);
      x = cx - cw / 2 + u * cw;
      y = top + d * (bot - top);
      al = 0.55;
    } else {
      // Platform tiles in perspective.
      const depth = Math.pow(a, 0.5);
      const floorTop = 0.3;
      y = floorTop + (1 - floorTop) * depth;
      if (b < 0.6) {
        const line = Math.floor(d * 17) - 8;
        x = vx + ((line * 0.125) * (y - vy)) / (1 - vy);
        y += (noise(i, 4) - 0.5) * 0.002;
      } else {
        const row = Math.floor(noise(i, 4) * 13) / 13;
        y = floorTop + (1 - floorTop) * Math.pow(row, 1.9);
        const half = (1.05 * (y - vy)) / (1 - vy);
        x = vx + (d * 2 - 1) * half;
      }
      al = 0.28 + 0.32 * ((y - floorTop) / (1 - floorTop));
      const inBox = x > BOX.x + 0.02 && x < BOX.x + BOX.w - 0.02 && y > BOX.y + 0.06 && y < BOX.y + BOX.h - 0.03;
      if (inBox || x < 0 || x > 1) al = 0;
    }
    out.a.set([fr.x + x * W, fr.y + y * H, size, al], i * 4);
    out.c[i] = slot;
  }
  return out;
}

const BUILD: Record<FormationId, (m: PaperMap, fr: Frame) => Formation> = { map, esg, cordon, genomics, guardian, evolution };

export const usesSquare = (id: FormationId) => id === 'map' || id === 'genomics';

export function build(id: FormationId, m: PaperMap, fr: Frame): Formation {
  return BUILD[id](m, usesSquare(id) ? square(fr) : fr);
}
