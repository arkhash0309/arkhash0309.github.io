import { Link, useParams } from 'react-router-dom';
import { FieldStage } from '../field/FieldStage';
import { Checker } from '../components/Checker';
import { Arrow, Out } from '../components/Icons';
import { benchmark } from '../data/benchmark';
import { getProject, projects } from '../data/projects';
import NotFound from './NotFound';

export default function CaseStudy() {
  const { slug = '' } = useParams();
  const p = getProject(slug);
  if (!p) return <NotFound />;
  const next = projects[(projects.indexOf(p) + 1) % projects.length];

  return (
    <main id="main" className="case" key={p.slug}>
      <header className="wrap case-head">
        <h1>{p.title}</h1>
        <p className="lede">{p.summary}</p>
        {p.links.length > 0 ? (
          <p className="actions">
            {p.links.map((l) => (
              <a key={l.href} className="btn" href={l.href} target="_blank" rel="noreferrer noopener">
                {l.label} <Out />
              </a>
            ))}
          </p>
        ) : (
          <p className="fine">The source is private for now.</p>
        )}
      </header>

      <div className={`case-stage is-${p.formation}`}>
        <FieldStage formation={p.formation} layout="banner" />
      </div>

      {p.formation === 'esg' && (
        <details className="wrap table-view">
          <summary>See the benchmark as a table</summary>
          <table>
            <thead>
              <tr><th scope="col">Model</th><th scope="col">Composite quality</th><th scope="col">Claims matching the evidence</th></tr>
            </thead>
            <tbody>
              {benchmark.map((b) => (
                <tr key={b.name}><th scope="row">{b.name}</th><td>{b.score.toFixed(3)}</td><td>{(b.direction * 100).toFixed(1)}%</td></tr>
              ))}
            </tbody>
          </table>
        </details>
      )}

      <ul className="wrap facts">
        {p.facts.map((f) => (
          <li key={f.label}><strong>{f.value}</strong><span>{f.label}</span></li>
        ))}
      </ul>

      <div className="wrap case-body">
        <dl className="meta">
          {p.meta.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        <div className="prose">
          {p.sections.map((s) => (
            <section key={s.heading}>
              <h2>{s.heading}</h2>
              {s.body.map((t) => <p key={t}>{t}</p>)}
            </section>
          ))}
        </div>
      </div>

      <section className="wrap flow">
        <h2>{p.stepsTitle}</h2>
        <ol>
          {p.steps.map((s) => (
            <li key={s.name}><h3>{s.name}</h3><p>{s.detail}</p></li>
          ))}
        </ol>
      </section>

      {p.extra === 'checker' && <div className="wrap"><Checker /></div>}
      {p.extra === 'graph' && (
        <figure className="wrap shot">
          <img src="/img/genomicir-graph.webp" width="940" height="618" loading="lazy" alt="GenomicIR-NLP graph explorer showing papers linked to BRCA1, breast cancer and related genes and diseases" />
          <figcaption>The graph explorer, showing papers and entities connected to BRCA1 and breast cancer.</figcaption>
        </figure>
      )}

      <nav className="wrap next" aria-label="Next project">
        <Link to={`/projects/${next.slug}/`}>
          <span>Next project</span>
          <b>{next.headline} <Arrow /></b>
        </Link>
      </nav>
    </main>
  );
}
