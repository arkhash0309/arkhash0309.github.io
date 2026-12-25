import { benchmark } from '../data/benchmark';
import { BARS, BOX, BREAST_CANCER_HITS, FIT, GATES, MODELS, MODEL_SLOT, candidates, hiddenCandidates, type FormationId } from './formations';

const pct = (v: number) => `${(v * 100).toFixed(2)}%`;

const REGIONS: [string, number, number][] = [
  ['Brain and ageing', 0.185, 0.445],
  ['Population genetics', 0.46, 0.31],
  ['Genome assembly', 0.7, 0.13],
  ['Drug resistance', 0.86, 0.66],
  ['Viruses', 0.68, 0.87],
  ['Microbiome', 0.735, 0.55],
  ['Cancer', 0.36, 0.53],
  ['Gene regulation', 0.17, 0.69],
  ['CRISPR and spatial', 0.31, 0.86],
  ['Plants and crops', 0.9, 0.26],
];

function MapLabels() {
  return (
    <>
      {REGIONS.map(([name, x, y]) => (
        <span key={name} className={x > 0.85 ? 'fl-region is-edge' : 'fl-region'} style={{ left: pct(x), top: pct(y) }}>
          {name}
        </span>
      ))}
    </>
  );
}

function EsgLabels() {
  const h = 1 / benchmark.length;
  return (
    <>
      {benchmark.map((r, i) => (
        <div key={r.name} className={r.tuned ? 'fl-row is-tuned' : 'fl-row'} style={{ top: pct(i * h), height: pct(h) }}>
          <span className="fl-name" style={{ width: pct(BARS.left - 0.02) }}>
            {r.name}
          </span>
          <span className="fl-val" style={{ left: `calc(${pct(BARS.left + (BARS.right - BARS.left) * r.score)} + 8px)` }}>
            {r.score.toFixed(3)}
          </span>
        </div>
      ))}
      <p className="fl-note">Composite explanation quality, 0 to 1. GPT-5-mini wrote the reference explanations.</p>
    </>
  );
}

function CordonLabels() {
  const stages = ['Rules', 'Encoder', 'Judge model'];
  return (
    <>
      {GATES.map((g, i) => (
        <div key={g} className="fl-gate" style={{ left: pct(g) }}>
          <span>{stages[i]}</span>
        </div>
      ))}
      <span className="fl-end" style={{ left: 0 }}>Tool results</span>
      <span className="fl-end" style={{ right: 0 }}>Agent</span>
      <p className="fl-note">
        <i className="dot s1" /> Ordinary results <i className="dot s3" /> Injected instructions. An illustration, not measured traffic.
      </p>
    </>
  );
}

function GenomicsLabels() {
  return (
    <>
      <p className="fl-note">
        <i className="dot s2" /> The {BREAST_CANCER_HITS} papers with “breast cancer” in the title, among all 7,069.
      </p>
    </>
  );
}

function GuardianLabels() {
  return (
    <>
      <div className="fl-box" style={{ left: pct(BOX.x), top: pct(BOX.y), width: pct(BOX.w), height: pct(BOX.h) }}>
        <span>Unattended bag</span>
      </div>
      <p className="fl-note">An illustration of the detector’s view, drawn in points.</p>
    </>
  );
}

function EvolutionLabels() {
  const y = (v: number) => pct(1 - (v - FIT.min) / (FIT.max - FIT.min));
  return (
    <>
      {[0, 0.5, 1, 1.5].map((v) => (
        <div key={v} className="fl-grid" style={{ top: y(v) }}>
          <span>{v.toFixed(1)}</span>
        </div>
      ))}
      {[0, 5, 10, 15, 20].map((g) => (
        <span key={g} className="fl-tick" style={{ left: pct((g + 0.5) / 21) }}>
          {g === 0 ? 'Gen 0' : g}
        </span>
      ))}
      <p className="fl-note is-low">
        {MODELS.map((m, i) => (
          <span key={m} className="fl-key">
            <i className={`dot s${MODEL_SLOT[i]}`} /> {m}{' '}
          </span>
        ))}
        <br />
        Fitness of {candidates.length} candidate models, higher is better. {hiddenCandidates} below the axis are not shown.
      </p>
    </>
  );
}

const LABELS: Record<FormationId, () => JSX.Element> = {
  map: MapLabels,
  esg: EsgLabels,
  cordon: CordonLabels,
  genomics: GenomicsLabels,
  guardian: GuardianLabels,
  evolution: EvolutionLabels,
};

export function FieldLabels({ id }: { id: FormationId }) {
  const L = LABELS[id];
  return <L />;
}
