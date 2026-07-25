import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Button, Input } from '../components/ui.jsx';
import Seal from '../components/Seal.jsx';

const home = (role) => ({ admin: '/admin', staff: '/staff', citizen: '/citizen' }[role] || '/');

const DEMO = [
  ['Administrator', 'admin@panchayat.gov', 'admin1234'],
  ['Staff', 'staff@panchayat.gov', 'staff1234'],
  ['Citizen', 'citizen@panchayat.gov', 'citizen1234'],
];

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = mode === 'login' ? await login(email, password) : await register(email, password);
      navigate(home(user.role));
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between bg-brand-900 p-10 text-brand-50 md:flex">
        <Link to="/" className="flex items-center gap-2.5">
          <Seal size={34} className="text-accent-400" />
          <span className="font-display text-lg font-semibold">GramSeva</span>
        </Link>
        <div>
          <Seal size={150} className="mb-6 text-accent-400/90" />
          <h2 className="font-display text-3xl leading-tight">The Panchayat office, open online.</h2>
          <p className="mt-3 max-w-sm text-sm text-brand-200">
            Certificates, schemes, and village records — all in one trusted place, for every resident of the Gram Panchayat.
          </p>
        </div>
        <p className="text-xs text-brand-400">A RURAL-IT-Hub initiative</p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center bg-paper p-6">
        <div className="w-full max-w-sm">
          <Link to="/" className="mb-6 flex items-center gap-2 md:hidden">
            <Seal size={30} className="text-brand-700" />
            <span className="font-display text-lg font-semibold text-brand-900">GramSeva</span>
          </Link>

          <h1 className="font-display text-2xl font-semibold text-brand-900">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h1>
          <p className="mt-1 mb-6 text-sm text-gray-500">
            {mode === 'login' ? 'Sign in to access your services.' : 'Citizens can register here. Staff and admins are added by an administrator.'}
          </p>

          <form onSubmit={submit} className="space-y-3">
            <Input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
            </Button>
          </form>

          <button
            className="mt-4 text-sm text-brand-700 hover:underline"
            onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
          >
            {mode === 'login' ? 'New citizen? Create an account' : 'Already registered? Sign in'}
          </button>

          <div className="mt-8 rounded-lg border border-line bg-white p-3">
            <p className="mb-2 text-xs font-medium text-gray-500">Demo accounts — click to fill</p>
            <div className="space-y-1">
              {DEMO.map(([label, e, p]) => (
                <button
                  key={e}
                  onClick={() => { setEmail(e); setPassword(p); setMode('login'); }}
                  className="flex w-full items-center justify-between rounded-md px-2 py-1 text-left text-xs hover:bg-brand-50"
                >
                  <span className="font-medium text-brand-800">{label}</span>
                  <span className="text-gray-400">{e}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
