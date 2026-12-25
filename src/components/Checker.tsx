import { useMemo, useState } from 'react';
import reports from '../data/explanations.json';

type Claim = { feature: string; shap: number; claim: string; text: string };
const nice = (f: string) => {
  const s = f.replace(/_/g, ' ');
  return (s.charAt(0).toUpperCase() + s.slice(1)).replace(/\b(cf|eps|ebit)\b/gi, (m) => m.toUpperCase()).replace(/^PPE$/i, 'PPE');
};

/** Real outputs from the fine-tuned model, checked claim by claim against their SHAP evidence. */
export function Checker() {
  const [r, setR] = useState(0);
  const [sel, setSel] = useState(7);
  const [forged, setForged] = useState<number | null>(null);
  const report = reports[r];
  const claims = useMemo<Claim[]>(
    () => report.claims.map((c, i) => (i === forged ? { ...c, claim: c.claim === 'raised' ? 'lowered' : 'raised' } : c)),
    [report, forged]
  );
  const max = Math.max(...claims.map((c) => Math.abs(c.shap)));
  const ok = (c: Claim) => c.claim === (c.shap > 0 ? 'raised' : 'lowered');
  const passed = claims.filter(ok).length;
  const pick = claims[sel];

  const choose = (i: number) => {
    setR(i);
    setForged(null);
    const bad = reports[i].claims.findIndex((c) => !ok(c));
    setSel(bad < 0 ? 0 : bad);
  };
  const tamper = () => {
    if (forged !== null) {
      setForged(null);
      return;
    }
    const good = report.claims.map((c, i) => (ok(c) ? i : -1)).filter((i) => i >= 0);
    const i = good[Math.floor(Math.random() * good.length)];
    setForged(i);
    setSel(i);
  };

  return (
    <section className="checker" aria-labelledby="checker-h">
      <div className="checker-head">
        <h2 id="checker-h">Check an explanation yourself</h2>
        <p>
          These are real reports from the tuned model. Each claim says whether a feature raised or lowered the predicted score. The bar
          shows what the evidence says. Pick a claim to read the model’s sentence.
        </p>
        <div className="tabs" role="group" aria-label="Company">
          {reports.map((x, i) => (
            <button key={x.ticker} type="button" aria-pressed={i === r} onClick={() => choose(i)}>
              {x.name}
            </button>
          ))}
        </div>
      </div>
      <ul className="claims">
        {claims.map((c, i) => {
          const good = ok(c);
          const w = `${(Math.abs(c.shap) / max) * 50}%`;
          return (
            <li key={c.feature}>
              <button type="button" aria-pressed={i === sel} className={good ? '' : 'is-bad'} onClick={() => setSel(i)}>
                <span className="claim-text">
                  {nice(c.feature)} <b>{c.claim}</b> the score
                </span>
                <span className="claim-bar" aria-label={`Evidence: ${c.shap > 0 ? 'raised' : 'lowered'} it by ${Math.abs(c.shap)}`} role="img">
                  <i className={c.shap > 0 ? 'up' : 'down'} style={c.shap > 0 ? { left: '50%', width: w } : { right: '50%', width: w }} />
                </span>
                <span className="claim-num">{c.shap > 0 ? '+' : '−'}{Math.abs(c.shap).toFixed(2)}</span>
                <span className="claim-ok">
                  <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {good ? <path d="m3 8.5 3.2 3.2L13 4.8" /> : <path d="m4 4 8 8M12 4l-8 8" />}
                  </svg>
                  {good ? 'Agrees' : 'Contradicts'}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="checker-side" aria-live="polite">
        <p className="checker-score">
          <strong>{passed} of {claims.length}</strong> claims agree with the evidence
        </p>
        <blockquote>
          {forged === sel ? `${nice(pick.feature)} ${pick.claim} the predicted ESG score.` : pick.text}
        </blockquote>
        {forged === sel ? (
          <p className="checker-why">You planted this one. The claim says “{pick.claim}”, and the evidence is {pick.shap > 0 ? 'positive' : 'negative'}.</p>
        ) : (
          !ok(pick) && <p className="checker-why">A genuine mistake by the model. The evidence is {pick.shap > 0 ? 'positive' : 'negative'}, but it claimed the feature {pick.claim} the score.</p>
        )}
        <button type="button" className="btn quiet" onClick={tamper}>
          {forged === null ? 'Plant a false claim' : 'Remove the false claim'}
        </button>
        <p className="fine">Model output for research, not an assessment of these companies.</p>
      </div>
    </section>
  );
}
