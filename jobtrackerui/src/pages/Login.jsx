import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { BriefcaseBusiness, Eye, EyeOff, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getApiError } from '../services/api';

export default function Login() {
  const { isAuthenticated, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [registerMode, setRegisterMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  const set = (key) => (event) => setForm((value) => ({ ...value, [key]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    if (registerMode && !form.password.trim()) {
      setError('Password cannot be blank.');
      return;
    }
    if (registerMode && new TextEncoder().encode(form.password).length > 72) {
      setError('Password must be no more than 72 UTF-8 bytes.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      if (registerMode) await register(form);
      else await login({ email: form.email, password: form.password });
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (requestError) {
      setError(getApiError(requestError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-intro">
        <div className="auth-brand"><span className="brand-mark"><BriefcaseBusiness size={22} strokeWidth={2.2} /></span><strong>Trackly</strong></div>
        <div className="auth-story">
          <span className="eyebrow"><Sparkles size={14} /> YOUR NEXT CHAPTER STARTS HERE</span>
          <h1>Make your next move<br /><span>your best one.</span></h1>
          <p>Bring your job search into focus. Keep applications, interviews, and follow-ups moving—all in one calm place.</p>
          <div className="auth-proof"><div className="proof-avatars"><span>A</span><span>M</span><span>J</span></div><span>One organized search. A lot more headspace.</span></div>
        </div>
        <div className="auth-decoration decoration-one" /><div className="auth-decoration decoration-two" />
        <span className="auth-footnote">A little more clarity, every day.</span>
      </div>
      <div className="auth-form-side">
        <div className="auth-form-wrap">
          <span className="mobile-auth-brand"><span className="brand-mark"><BriefcaseBusiness size={21} strokeWidth={2.2} /></span> Trackly</span>
          <div className="auth-heading"><span className="eyebrow">WELCOME {registerMode ? 'ABOARD' : 'BACK'}</span><h2>{registerMode ? 'Create your account' : 'Good to see you again.'}</h2><p>{registerMode ? 'Start making space for the right opportunity.' : 'Pick up right where you left off.'}</p></div>
          <form onSubmit={submit} className="auth-form">
            {registerMode && <label className="field"><span>Full name</span><input autoComplete="name" required maxLength="100" value={form.fullName} onChange={set('fullName')} placeholder="Your name" /></label>}
            <label className="field"><span>Email address</span><input autoComplete="email" type="email" required maxLength="254" value={form.email} onChange={set('email')} placeholder="you@example.com" /></label>
            <label className="field"><span>Password</span><div className="password-field"><input autoComplete={registerMode ? 'new-password' : 'current-password'} type={showPassword ? 'text' : 'password'} required minLength={registerMode ? 12 : undefined} maxLength="72" value={form.password} onChange={set('password')} placeholder={registerMode ? 'At least 12 characters' : 'Enter your password'} /><button type="button" className="password-toggle" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>{registerMode && <small className="field-hint">Use 12–72 characters.</small>}</label>
            {error && <div role="alert" className="inline-error">{error}</div>}
            <button className="button button-primary auth-submit" disabled={busy}>{busy ? 'Please wait…' : registerMode ? 'Create account' : 'Sign in'}<span>→</span></button>
          </form>
          <p className="auth-switch">{registerMode ? 'Already have an account?' : 'New to Trackly?'} <button onClick={() => { setError(''); setRegisterMode((value) => !value); }}>{registerMode ? 'Sign in' : 'Create an account'}</button></p>
          <p className="auth-privacy">Your search is yours. Your data stays private.</p>
          <Link className="auth-back" to="/">← Back to workspace</Link>
        </div>
      </div>
    </div>
  );
}
