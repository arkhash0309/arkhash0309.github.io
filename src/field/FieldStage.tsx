import { useCallback, useEffect, useRef, useState } from 'react';
import { PointField, type FieldTheme, type Frame } from './engine';
import { BARS, MODELS, build, candidateXY, candidates, square, usesSquare, type FormationId } from './formations';
import { benchmark } from '../data/benchmark';
import { FieldLabels } from './labels';
import { isStacked } from './layout';
import { loadPapers, useMap } from './usePapers';

export type Layout = 'hero' | 'work' | 'banner';

/** `copyEnd` is where the hero text stops, so the mobile map can start below it. */
function frameFor(layout: Layout, id: FormationId, W: number, H: number, copyEnd: number): Frame {
  const small = isStacked(window.innerWidth, window.innerHeight);
  const gut = Math.max(Math.min(Math.max(20, W * 0.04), 64), (W - 1500) / 2); // --gut in main.css
  const axis = id === 'evolution' && small ? 24 : 0; // room for y-axis numbers
  if (layout === 'hero') {
    if (small) {
      const s = Math.max(270, Math.min(W * 1.02, H + 8 - copyEnd));
      return { x: (W - s) / 2, y: copyEnd, w: s, h: s };
    }
    const s = Math.min(H * 0.98, W * 0.555, Math.max(H - 48, 280));
    return { x: W - gut * 0.4 - s, y: Math.max((H - s) / 2 + 18, 46), w: s, h: s };
  }
  if (layout === 'banner') {
    const pad = small ? 20 : 34;
    const h = H - pad * 2 - (small ? 74 : 56);
    const full = W - gut * 2;
    const w = id === 'guardian' ? Math.min(full, h * 1.6) : full; // keeps the scene in proportion
    return { x: (W - w) / 2 + axis, y: pad, w: w - axis, h };
  }
  const caption = id === 'evolution' ? 90 : 54; // legend and note under the chart
  if (small) return { x: 20 + axis, y: 102, w: W - 40 - axis, h: Math.min(H * 0.4, H * 0.62 - 102 - caption) };
  const sq = usesSquare(id);
  const y = Math.max(H * (sq ? 0.12 : 0.2), sq ? 64 : 100);
  return { x: W * 0.47, y, w: Math.min(W * 0.53 - gut, 860), h: Math.min(H * (sq ? 0.76 : 0.6), H - y - caption) };
}

function readTheme(): FieldTheme {
  const css = getComputedStyle(document.documentElement);
  const col = (name: string) => {
    const v = parseInt(css.getPropertyValue(name).trim().slice(1), 16);
    return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255] as [number, number, number];
  };
  return {
    colors: [col('--pt-0'), col('--pt-1'), col('--pt-2'), col('--pt-3')],
    glow: Number(css.getPropertyValue('--pt-glow')) || 1,
  };
}

type Tip = { x: number; y: number; title: string; body?: string; href?: string; flip: boolean };

export function FieldStage({
  formation,
  layout,
  highlight = null,
}: {
  formation: FormationId;
  layout: Layout;
  highlight?: number[] | null;
}) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const field = useRef<PointField | null>(null);
  const frame = useRef<Frame>({ x: 0, y: 0, w: 1, h: 1 });
  const want = useRef({ formation, layout });
  want.current = { formation, layout };
  const map = useMap();
  const [box, setBox] = useState<Frame | null>(null);
  const [tip, setTip] = useState<Tip | null>(null);
  const [failed, setFailed] = useState(false);
  const [context, setContext] = useState(0);

  const place = useCallback(
    (animate: boolean) => {
      const el = host.current;
      if (!el || !map || !field.current) return;
      const { formation: id, layout: lay } = want.current;
      const copy = el.closest('.story')?.querySelector<HTMLElement>('.search');
      const fr = frameFor(lay, id, el.clientWidth, el.clientHeight, copy ? copy.offsetTop + copy.offsetHeight : 0);
      frame.current = usesSquare(id) ? square(fr) : fr;
      field.current.drift = id === 'map' ? 0.9 : 0;
      field.current.go(build(id, map, fr), animate);
      setBox(frame.current);
    },
    [map]
  );

  useEffect(() => {
    const el = host.current;
    const cv = canvas.current;
    if (!el || !cv || !map) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let f: PointField;
    try {
      f = new PointField(cv, map.n, readTheme(), still);
    } catch (err) {
      // No WebGL: the page still reads fine without the picture.
      console.warn('Point field disabled:', err);
      setFailed(true);
      return;
    }
    field.current = f;
    let w = 0;
    let h = 0;
    const ro = new ResizeObserver(() => {
      // Mobile browsers change the height as the address bar hides; ignore that.
      if (el.clientWidth === w && Math.abs(el.clientHeight - h) < 90 && isStacked(w, h)) return;
      w = el.clientWidth;
      h = el.clientHeight;
      f.resize(w, h);
      place(false);
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => f.setVisible(e.isIntersecting));
    io.observe(el);
    const mo = new MutationObserver(() => f.setTheme(readTheme()));
    // Phones drop the WebGL context in the background; rebuild when it returns.
    const lost = (e: Event) => e.preventDefault();
    const restored = () => setContext((n) => n + 1);
    cv.addEventListener('webglcontextlost', lost);
    cv.addEventListener('webglcontextrestored', restored);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => {
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      cv.removeEventListener('webglcontextlost', lost);
      cv.removeEventListener('webglcontextrestored', restored);
      f.destroy();
      field.current = null;
    };
  }, [map, place, context]);

  useEffect(() => {
    setTip(null);
    place(true);
  }, [formation, layout, place]);

  useEffect(() => {
    field.current?.setHighlight(highlight);
  }, [highlight, map, context]);

  /** What sits under the pointer, if anything. Returns data only; titles load on demand. */
  const probe = useCallback(
    async (px: number, py: number, reach: number) => {
      if (!map) return null;
      const id = want.current.formation;
      const fr = frame.current;
      const flip = px > (host.current?.clientWidth ?? 0) - 300;
      if (id === 'map' || id === 'genomics') {
        let best = -1;
        let bd = reach * reach;
        for (let i = 0; i < map.n; i++) {
          const dx = fr.x + map.x[i] * fr.w - px;
          const dy = fr.y + map.y[i] * fr.h - py;
          const d = dx * dx + dy * dy;
          if (d < bd) {
            bd = d;
            best = i;
          }
        }
        if (best < 0) return null;
        const p = await loadPapers();
        return {
          x: fr.x + map.x[best] * fr.w,
          y: fr.y + map.y[best] * fr.h,
          title: p.t[best],
          href: `https://doi.org/10.1101/${p.d[best]}`,
          flip,
        } satisfies Tip;
      }
      if (id === 'evolution') {
        let best = -1;
        let bd = reach * reach;
        candidates.forEach((c, i) => {
          const q = candidateXY(c, i, fr);
          const d = (q.x - px) ** 2 + (q.y - py) ** 2;
          if (d < bd) {
            bd = d;
            best = i;
          }
        });
        if (best < 0) return null;
        const c = candidates[best];
        const q = candidateXY(c, best, fr);
        return {
          ...q,
          title: `${MODELS[c.model]}, generation ${c.gen}`,
          body: `Fitness ${c.fitness.toFixed(2)}. Error (RMSE) ${c.rmse.toFixed(4)}, Sharpe-like ratio ${c.sharpe.toFixed(2)}.`,
          flip,
        } satisfies Tip;
      }
      if (id === 'esg') {
        const r = Math.floor(((py - fr.y) / fr.h) * benchmark.length);
        const row = benchmark[r];
        if (!row || px < fr.x || px > fr.x + fr.w) return null;
        return {
          x: Math.min(px, fr.x + fr.w * (BARS.left + (BARS.right - BARS.left) * row.score)),
          y: fr.y + (fr.h / benchmark.length) * (r + 0.5),
          title: row.name,
          body: `Composite ${row.score.toFixed(3)}. ${(row.direction * 100).toFixed(1)}% of its claims point the same way as the evidence.`,
          flip,
        } satisfies Tip;
      }
      return null;
    },
    [map]
  );

  const seq = useRef(0);
  const at = (e: React.PointerEvent | React.MouseEvent) => {
    const r = host.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };
  const onMove = async (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') return;
    const n = ++seq.current;
    const t = await probe(...at(e), 13).catch(() => null);
    if (n === seq.current) setTip(t);
  };
  const onClick = async (e: React.MouseEvent) => {
    const touch = (e.nativeEvent as PointerEvent).pointerType === 'touch';
    const n = ++seq.current;
    const t = await probe(...at(e), touch ? 24 : 13).catch(() => null);
    if (n !== seq.current) return;
    if (t && 'href' in t && t.href && !touch) window.open(t.href, '_blank', 'noopener');
    else setTip(t);
  };

  return (
    <div ref={host} className={`field field-${layout}`} data-formation={formation}>
      <canvas
        ref={canvas}
        aria-hidden="true"
        style={{ cursor: tip?.href ? 'pointer' : undefined }}
        onPointerMove={onMove}
        onPointerLeave={(e) => {
          if (e.pointerType === 'touch') return;
          seq.current++;
          setTip(null);
        }}
        onClick={onClick}
      />
      {box && !failed && (
        <div
          key={formation + layout}
          className={`fl fl-${formation}`}
          aria-hidden="true"
          style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
        >
          <FieldLabels id={formation} />
        </div>
      )}
      {tip && (
        <div className={tip.flip ? 'tip is-flip' : 'tip'} style={{ left: tip.x, top: tip.y }}>
          <strong>{tip.title}</strong>
          {tip.body && <span>{tip.body}</span>}
          {tip.href && (
            <a href={tip.href} target="_blank" rel="noreferrer noopener">
              Open on bioRxiv
            </a>
          )}
        </div>
      )}
    </div>
  );
}
