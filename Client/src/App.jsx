import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import Gallery from './pages/admin/Admin.jsx';
import Detail from './pages/Detail.jsx';
import Intro from './pages/intro.jsx';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ADMIN_TOKEN_KEY, loginAdmin, verifyAdmin } from './lib/api.js';
import AdminItems from './pages/admin/Admin.jsx';
import ItemForm from './pages/admin/ItemForm.jsx';
// Change this to your own secret path. Never link to it anywhere.
export const ADMIN_PATH = '/studio-k7q2';
export const ADMIN_PATH_LOGIN = '/login';
export const ADMIN_PATH_ITEMS = '/studio-k7q2/items';
function Admin() {
  const location = useLocation();
  const navigate = useNavigate();
  const [passcode, setPasscode] = useState('');
  const [token, setToken] = useState(() => window.sessionStorage.getItem(ADMIN_TOKEN_KEY));
  const [status, setStatus] = useState(token ? 'checking' : 'locked');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.append(meta);
    return () => meta.remove();
  }, []);

  useEffect(() => {
    if (!token) {
      return undefined;
      navigate(ADMIN_PATH_LOGIN);
    }

    let active = true;
    verifyAdmin(token).then(() => {
      if (active) setStatus('authenticated');
    }).catch(() => {
      if (active) {
        window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
        setToken('');
        setStatus('locked');
        setError('Your session could not be verified. Please enter your passcode again.');
        navigate(ADMIN_PATH_LOGIN);
      }
    });

    return () => {
      active = false;
    };
  }, [token]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const session = await loginAdmin(passcode);
      window.sessionStorage.setItem(ADMIN_TOKEN_KEY, session.token);
      setPasscode('');
      setStatus('checking');
      setToken(session.token);
      navigate(ADMIN_PATH);
    } catch (loginError) {
      setError(loginError.message === 'wrong passcode'
        ? 'That passcode is incorrect. Please try again.'
        : loginError.message);
    } finally {
      setSubmitting(false);
    }
  }

  function handleSignOut() {
    window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    setToken('');
    setStatus('locked');
    setError('');
  }

  return (
    <main className="wrap admin-wrap">
      <section className="admin-panel" aria-labelledby="admin-title">
        <p className="admin-eyebrow">Manha Invitations</p>
        <h1 id="admin-title">Admin</h1>
        {status === 'checking' && <p role="status">Verifying your session…</p>}
        {status === 'authenticated' ? ( 
          <p>You are authenticated. If you wish to sign out, please click the button below.</p>
        ) : null}
        {status === 'authenticated' ? (
          <button className="order admin-submit" type="button" onClick={handleSignOut}>
            Sign out
          </button>
          
        ) :
         status === 'locked' ? (
          <form onSubmit={handleSubmit}>
            <label className="field" htmlFor="admin-passcode">Passcode</label>
            <input
              className="admin-passcode"
              id="admin-passcode"
              type="password"
              autoComplete="current-password"
              value={passcode}
              onChange={(event) => setPasscode(event.target.value)}
              required
              autoFocus
            />
            {error && <p className="error" role="alert">{error}</p>}
            <button className="order admin-submit" type="submit" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        ) : null}
      </section>
    </main>
  );
}

function NotFound() {
  return (
    <main className="wrap">
      <h1>Page not found</h1>
      <p><Link to="/">Back to the gallery</Link></p>
    </main>
  );
}

export default function App() {
  const navigate = useNavigate();

  return (
    <>
      {/* <header className="topbar">
        <Link to="/" className="brand">Manha Invitations</Link>
      </header> */}
      <Routes>
        <Route path={ADMIN_PATH_LOGIN} element={<Admin />} />
        <Route path="/"  element={<Intro />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/d/:slug" element={<Detail />} />
        <Route
          path={ADMIN_PATH}
          element={<AdminItems onEdit={(item) => navigate(`${ADMIN_PATH_ITEMS}/${item?.id ?? 'new'}`)} />}
        />
        <Route path={`${ADMIN_PATH_ITEMS}/:item_id`} element={<ItemForm />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
