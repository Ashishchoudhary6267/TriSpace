import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { getProfile, updateProfile, changePassword } from '../api/auth';
import { useAuth } from '../hooks/useAuth';
import { formatDate } from '../utils/helpers';

const INPUT = 'w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none';
const LABEL = 'block text-sm font-semibold text-stone-700 mb-2';
const BUTTON = 'px-6 py-3 bg-brand-600 text-white font-bold rounded-xl hover:bg-brand-700 transition disabled:bg-stone-400';
const CARD = 'bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 space-y-5';

function Message({ result }) {
  if (!result) return null;
  return (
    <p role="status" className={`font-semibold ${result.ok ? 'text-green-700' : 'text-red-600'}`}>{result.text}</p>
  );
}

// Tracks saving state and the message shown under a form
const useSave = () => {
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);

  const save = async (action) => {
    setSaving(true);
    setResult(null);
    try {
      setResult({ ok: true, text: await action() });
    } catch (err) {
      setResult({ ok: false, text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return { saving, result, setResult, save };
};

function DetailsForm({ profile }) {
  const { token, login } = useAuth();
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone || '');
  const { saving, result, save } = useSave();

  const handleSubmit = (e) => {
    e.preventDefault();
    save(async () => {
      const data = await updateProfile({ name, phone });
      login(data.user, token);
      setName(data.user.name);
      setPhone(data.user.phone || '');
      return data.message;
    });
  };

  return (
    <form onSubmit={handleSubmit} className={CARD}>
      <h2 className="text-2xl font-bold text-stone-900">Your details</h2>
      <div>
        <p className={LABEL}>Email</p>
        <p className="text-stone-900 break-words">{profile.email}</p>
      </div>
      <div>
        <label htmlFor="name" className={LABEL}>Name</label>
        <input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} required className={INPUT} />
      </div>
      <div>
        <label htmlFor="phone" className={LABEL}>Mobile number</label>
        <input id="phone" type="tel" autoComplete="tel" placeholder="e.g. 98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} className={INPUT} />
        <p className="mt-1 text-sm text-stone-500">Shown to logged-in tenants on your listings.</p>
      </div>
      <button type="submit" disabled={saving} className={BUTTON}>{saving ? 'Saving...' : 'Save details'}</button>
      <Message result={result} />
    </form>
  );
}

function PasswordForm({ email }) {
  const { login } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const { saving, result, setResult, save } = useSave();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (newPassword !== confirm) {
      setResult({ ok: false, text: "The new passwords don't match" });
      return;
    }
    save(async () => {
      const data = await changePassword(currentPassword, newPassword);
      // The old token no longer works, so switch to the new one
      login(data.user, data.token);
      setCurrentPassword('');
      setNewPassword('');
      setConfirm('');
      return data.message;
    });
  };

  return (
    <form onSubmit={handleSubmit} className={CARD}>
      <h2 className="text-2xl font-bold text-stone-900">Change password</h2>
      {/* Lets password managers know which account this is */}
      <input type="text" autoComplete="username" value={email} readOnly hidden />
      <div>
        <label htmlFor="currentPassword" className={LABEL}>Current password</label>
        <input id="currentPassword" type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required className={INPUT} />
      </div>
      <div>
        <label htmlFor="newPassword" className={LABEL}>New password (at least 6 characters)</label>
        <input id="newPassword" type="password" autoComplete="new-password" minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required className={INPUT} />
      </div>
      <div>
        <label htmlFor="confirm" className={LABEL}>Repeat new password</label>
        <input id="confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required className={INPUT} />
      </div>
      <p className="text-sm text-stone-500">You'll be logged out on all your other devices.</p>
      <button type="submit" disabled={saving} className={BUTTON}>{saving ? 'Changing...' : 'Change password'}</button>
      <Message result={result} />
    </form>
  );
}

function Profile() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getProfile()
      .then((data) => setProfile(data.user))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-stone-900">Profile</h1>
          {profile && <p className="text-stone-600 mt-1">Member since {formatDate(profile.createdAt)}</p>}
        </div>
        {error && <p className="text-red-600 font-semibold">{error}</p>}
        {!error && !profile && <p className="text-stone-600">Loading your profile...</p>}
        {profile && (
          <>
            <DetailsForm profile={profile} />
            <PasswordForm email={profile.email} />
          </>
        )}
      </div>
    </div>
  );
}

export default Profile;
