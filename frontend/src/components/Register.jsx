import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { registerUser } from '../api/auth';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { FIELD, HINT, LABEL, PRIMARY } from '../utils/styles';

function Register() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  // Go back to the page that asked the visitor to log in
  const returnTo = useLocation().state?.from || '/';
  const { login } = useAuth();
  const toast = useToast();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await registerUser(formData);
      login(data.user, data.token);
      toast.success(`Welcome to TriSpace, ${data.user.name}!`);
      navigate(returnTo, { replace: true });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const field = { onChange: handleChange, className: FIELD, disabled: loading };
  return (
    <>
      <h1 className="text-4xl font-bold">Create an account</h1>
      <p className="mt-2 mb-8 text-lg text-stone-700">One account for finding a home and renting one out.</p>
      <form onSubmit={handleRegister} className="space-y-5">
        <div>
          <label htmlFor="name" className={LABEL}>Full name</label>
          <input id="name" name="name" autoComplete="name" value={formData.name} required {...field} />
        </div>
        <div>
          <label htmlFor="email" className={LABEL}>Email</label>
          <input id="email" name="email" type="email" autoComplete="email" value={formData.email} required {...field} />
        </div>
        <div>
          <label htmlFor="phone" className={LABEL}>Mobile number (optional)</label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" value={formData.phone} {...field} />
          <p className={HINT}>Only needed if you list a property.</p>
        </div>
        <div>
          <label htmlFor="password" className={LABEL}>Password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" minLength={6} value={formData.password} required {...field} />
          <p className={HINT}>At least 6 characters.</p>
        </div>
        {error && <p role="alert" className="font-semibold text-brick-700">{error}</p>}
        <button type="submit" disabled={loading} className={`${PRIMARY} w-full`}>{loading ? 'Creating account...' : 'Create account'}</button>
      </form>
    </>
  );
}

export default Register;
