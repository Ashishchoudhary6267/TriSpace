import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { registerUser } from '../api/auth';
import { useAuth } from '../hooks/useAuth';

function Register() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', phone: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  // Go back to the page that asked the visitor to log in
  const returnTo = useLocation().state?.from || '/home';
  const { login } = useAuth();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = await registerUser(formData);
      setMessage('✅ ' + data.message);
      login(data.user, data.token);
      setTimeout(() => navigate(returnTo), 1500);
    } catch (error) {
      setMessage('❌ ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 w-full max-w-md mx-auto mt-10">
      <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Join TriSpace</h2>
      <p className="text-gray-500 mb-8 font-medium">Create an account in Mohali, Chandigarh, or Panchkula</p>
      <form onSubmit={handleRegister} className="space-y-4">
        <input type="text" placeholder="Full Name" value={formData.name} onChange={(e)=>setFormData({...formData, name: e.target.value})} className="w-full p-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500" required disabled={loading} />
        <input type="email" placeholder="Email Address" value={formData.email} onChange={(e)=>setFormData({...formData, email: e.target.value})} className="w-full p-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500" required disabled={loading} />
        <input type="password" minLength={6} placeholder="Password (at least 6 characters)" value={formData.password} onChange={(e)=>setFormData({...formData, password: e.target.value})} className="w-full p-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500" required disabled={loading} />
        <input type="tel" placeholder="Mobile number (optional)" value={formData.phone} onChange={(e)=>setFormData({...formData, phone: e.target.value})} className="w-full p-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500" disabled={loading} />
        <button type="submit" disabled={loading} className="w-full py-4 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-bold rounded-xl shadow-lg shadow-green-200 transition transform active:scale-95">{loading ? 'Creating Account...' : 'Create Account'}</button>
      </form>
      {message && <p className={`mt-4 font-bold text-center ${message.includes('✅') ? 'text-green-600' : 'text-red-600'}`}>{message}</p>}
    </div>
  );
}

export default Register;