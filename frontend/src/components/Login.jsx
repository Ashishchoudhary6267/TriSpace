import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { loginUser } from '../api/auth';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { FIELD, LABEL, PRIMARY } from '../utils/styles';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  // Go back to the page that asked the visitor to log in
  const returnTo = useLocation().state?.from || '/';
  const { login } = useAuth();
  const toast = useToast();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await loginUser(email, password);
      login(data.user, data.token);
      toast.success(data.message);
      navigate(returnTo, { replace: true });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <>
      <h1 className="text-4xl font-bold">Log in</h1>
      <p className="mt-2 mb-8 text-lg text-stone-700">Contact owners, save homes and manage your listings.</p>
      <form onSubmit={handleLogin} className="space-y-5">
        <div>
          <label htmlFor="email" className={LABEL}>Email</label>
          <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={FIELD} required disabled={loading} />
        </div>
        <div>
          <label htmlFor="password" className={LABEL}>Password</label>
          <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={FIELD} required disabled={loading} />
        </div>
        {error && <p role="alert" className="font-semibold text-brick-700">{error}</p>}
        <button type="submit" disabled={loading} className={`${PRIMARY} w-full`}>{loading ? 'Logging in...' : 'Log in'}</button>
      </form>
    </>
  );
}

export default Login;
