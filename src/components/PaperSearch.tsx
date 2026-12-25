import { useEffect, useRef, useState } from 'react';
import { loadPapers } from '../field/usePapers';

const IDEAS = ['CRISPR', 'malaria', 'Alzheimer', 'whale'];

/** Lights up papers whose title contains the query. */
export function PaperSearch({ onHits }: { onHits: (ids: number[] | null) => void }) {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const latest = useRef('');

  useEffect(() => {
    const term = q.trim().toLowerCase();
    latest.current = term;
    if (term.length < 2) {
      onHits(null);
      setStatus('');
      return;
    }
    const t = setTimeout(async () => {
      try {
        const { t: titles } = await loadPapers();
        if (latest.current !== term) return;
        const ids: number[] = [];
        titles.forEach((title, i) => title.toLowerCase().includes(term) && ids.push(i));
        onHits(ids);
        setStatus(ids.length === 1 ? '1 title matches' : `${ids.length.toLocaleString('en')} titles match`);
      } catch {
        setStatus('The paper list did not load. Check your connection and try again.');
      }
    }, 160);
    return () => clearTimeout(t);
  }, [q, onHits]);

  return (
    <div className="search">
      <label htmlFor="paper-q">Each point is one of 7,069 genomics papers, placed by meaning.</label>
      <div className="search-row">
        <input
          id="paper-q"
          type="search"
          value={q}
          placeholder="Find a topic"
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => void loadPapers().catch(() => {})}
        />
        {IDEAS.map((w) => (
          <button key={w} type="button" aria-pressed={q === w} onClick={() => setQ(q === w ? '' : w)}>
            {w}
          </button>
        ))}
      </div>
      <p className="search-status" role="status">{status}</p>
    </div>
  );
}
