import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main id="main" className="wrap lost">
      <h1>There’s no page at this address.</h1>
      <p className="lede">The link may be old, or the address mistyped.</p>
      <p className="actions"><Link className="btn" to="/">Go to the home page</Link></p>
    </main>
  );
}
