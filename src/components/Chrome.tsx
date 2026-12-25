import { Link } from 'react-router-dom';
import { EMAIL, LINKS, NAME } from '../data/site';
import { Moon, Sun } from './Icons';

function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', next === 'dark' ? '#1b0f1e' : '#f5f0f6');
  try {
    localStorage.setItem('arkhash-theme', next);
  } catch {
    /* private browsing: the choice just won't persist */
  }
}

export function Nav() {
  return (
    <header className="nav">
      <a className="skip" href="#main">Skip to content</a>
      <Link to="/" className="nav-name" aria-label={`${NAME}, home`}>
        Aadhavan Arkhash
      </Link>
      <nav aria-label="Main">
        <Link to="/#work">Work</Link>
        <Link to="/#experience">Experience</Link>
        <Link to="/#contact">Contact</Link>
        <button type="button" className="theme" onClick={toggleTheme} aria-label="Switch between light and dark">
          <Sun />
          <Moon />
        </button>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <p>{NAME}, Colombo, Sri Lanka</p>
      <ul>
        <li><a href={`mailto:${EMAIL}`}>Email</a></li>
        <li><a href={LINKS.github} rel="me noreferrer noopener" target="_blank">GitHub</a></li>
        <li><a href={LINKS.linkedin} rel="me noreferrer noopener" target="_blank">LinkedIn</a></li>
        <li><a href={LINKS.medium} rel="me noreferrer noopener" target="_blank">Medium</a></li>
      </ul>
    </footer>
  );
}
