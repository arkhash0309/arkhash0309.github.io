import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FieldStage } from '../field/FieldStage';
import type { FormationId } from '../field/formations';
import { isStacked } from '../field/layout';
import { PaperSearch } from '../components/PaperSearch';
import { Arrow, Out } from '../components/Icons';
import { inProgress, moreProjects, projects } from '../data/projects';
import { EMAIL, LINKS, NAME, awards, certifications, degree, jobs, tools } from '../data/site';

const stops: FormationId[] = ['map', ...projects.map((p) => p.formation)];

const Resume = () => (
  <a className="btn quiet" href="/resume.pdf" download="Aadhavan-Arkhash-Saravanakumar-Resume.pdf" aria-label="Download résumé">
    <span className="dl">Download résumé</span>
    <span className="dl-short">Résumé</span>
  </a>
);

function Story() {
  const [stop, setStop] = useState(0);
  const [hits, setHits] = useState<number[] | null>(null);
  const steps = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const line = window.innerHeight * (isStacked(window.innerWidth, window.innerHeight) ? 0.8 : 0.58);
      let now = 0;
      steps.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top < line) now = i;
      });
      setStop(now);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div className="story">
      <div className="stage">
        <FieldStage formation={stops[stop]} layout={stop === 0 ? 'hero' : 'work'} highlight={stop === 0 ? hits : null} />
      </div>
      <div className="steps">
        <section className="hero" ref={(el) => (steps.current[0] = el)}>
          <div className="hero-copy">
            <h1>I build AI that shows its evidence.</h1>
            <p className="lede">
              I’m {NAME}, a software engineer working on generative AI at AI3X. I build agents, retrieval systems and small language
              models, and I measure whether they can be trusted.
            </p>
            <p className="actions">
              <a className="btn" href="#work">See the work</a>
              <a className="btn quiet" href={`mailto:${EMAIL}`}>Email me</a>
              {__HAS_RESUME__ && <Resume />}
            </p>
          </div>
          <PaperSearch onHits={setHits} />
        </section>
        <div id="work">
          <h2 className="sr">Selected work</h2>
          {projects.map((p, i) => (
            <article key={p.slug} className="step">
              <div className="step-card" ref={(el) => (steps.current[i + 1] = el)}>
                <p className="step-name">{p.name}</p>
                <h3>{p.headline}</h3>
                <p>{p.blurb}</p>
                <p className="fact"><strong>{p.fact.value}</strong> {p.fact.label}</p>
                <Link className="more" to={`/projects/${p.slug}/`}>
                  Read the case study<span className="sr">: {p.name}</span> <Arrow />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main id="main">
      <Story />

      <section className="band">
        <div className="wrap split">
          <h2>In progress</h2>
          <div className="pair">
            {inProgress.map((p) => (
              <div key={p.name}>
                <h3>{p.name}</h3>
                <p>{p.body}</p>
                <p className="stage-tag">
                  {p.stage}
                  {p.href && <a href={p.href} target="_blank" rel="noreferrer noopener">Follow on GitHub <Out /></a>}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="experience">
        <div className="wrap split">
          <h2>Experience</h2>
          <div>
            {jobs.map((j) => (
              <article key={j.company} className="job">
                <header>
                  <h3>{j.company}</h3>
                  <p>{j.role}</p>
                  <p className="when">{j.when}</p>
                </header>
                {j.points && (
                  <dl>
                    {j.points.map((pt) => (
                      <div key={pt.title}>
                        <dt>{pt.title}</dt>
                        <dd>{pt.body}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </article>
            ))}
            <article className="job">
              <header>
                <h3>{degree.title}</h3>
                <p>{degree.school}</p>
                <p className="when">{degree.result}</p>
              </header>
              <p className="aside">{degree.before}</p>
            </article>
          </div>
        </div>
      </section>

      <section id="certifications">
        <div className="wrap split">
          <h2>Certifications</h2>
          <ul className="ledger">
            {certifications.map((c) => {
              const row = (
                <>
                  <b>{c.title}</b>
                  <span>
                    {c.issuer}
                    {c.date && `, ${c.date}`}
                    {c.id && <small>Credential ID {c.id}</small>}
                  </span>
                </>
              );
              return (
                <li key={c.title}>
                  {c.url ? <a href={c.url} target="_blank" rel="noreferrer noopener">{row}<Out /></a> : <div>{row}</div>}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section id="more">
        <div className="wrap split">
          <h2>More projects</h2>
          <ul className="ledger">
            {moreProjects.map((p) => (
              <li key={p.name}>
                {p.href ? (
                  <a href={p.href} target="_blank" rel="noreferrer noopener">
                    <b>{p.name}</b>
                    <span>{p.body}</span>
                    <Out />
                  </a>
                ) : (
                  <div>
                    <b>{p.name}</b>
                    <span>{p.body}</span>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <div className="wrap split">
          <h2>Skills</h2>
          <dl className="tools">
            {tools.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="awards">
        <div className="wrap split">
          <h2>Awards</h2>
          <ul className="ledger">
            {awards.map(([title, detail]) => (
              <li key={title}>
                <div>
                  <b>{title}</b>
                  <span>{detail}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="contact" className="contact">
        <div className="wrap">
          <h2>Have something that needs to be right, not just plausible?</h2>
          <a className="mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <p>
            Or find me on <a href={LINKS.linkedin} target="_blank" rel="noreferrer noopener">LinkedIn</a>,{' '}
            <a href={LINKS.github} target="_blank" rel="noreferrer noopener">GitHub</a> and{' '}
            <a href={LINKS.medium} target="_blank" rel="noreferrer noopener">Medium</a>.
          </p>
          {__HAS_RESUME__ && <p className="contact-cv"><Resume /></p>}
        </div>
      </section>
    </main>
  );
}
