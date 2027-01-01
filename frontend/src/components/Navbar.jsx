import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Heart, Menu, X } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../hooks/useAuth';

const BROWSE_LINKS = [
  { to: '/properties', label: 'All homes' },
  { to: '/properties?type=Flat', label: 'Flats' },
  { to: '/properties?type=Room', label: 'Rooms' },
  { to: '/properties?type=PG', label: 'PGs' },
];

function AccountMenu({ user, links, onLogout, className }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close when clicking elsewhere or pressing Escape
  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const item = 'block w-full text-left px-4 py-2.5 hover:bg-stone-100';
  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className={`flex items-center gap-1.5 px-4 py-2 rounded-full font-semibold transition-colors ${className}`}
      >
        <span className="max-w-32 truncate">{user.name}</span>
        <ChevronDown aria-hidden="true" className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-2 w-52 bg-white text-stone-900 rounded-2xl shadow-xl shadow-black/15 py-2 font-medium enter">
          {links.map(({ to, label }) => (
            <Link key={to} to={to} onClick={() => setOpen(false)} className={item}>{label}</Link>
          ))}
          <hr className="my-2 border-stone-200" />
          <button onClick={onLogout} className={`${item} text-brick-700`}>Log out</button>
        </div>
      )}
    </div>
  );
}

/**
 * 'dark' matches the dusk scene at the top of the homepage
 */
function Navbar({ dark = false }) {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const { user, isAdmin, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    setIsOpen(false);
    logout();
    navigate('/');
  };

  const accountLinks = [
    { to: '/my-listings', label: 'My listings' },
    { to: '/profile', label: 'Profile' },
    ...(isAdmin ? [{ to: '/admin-dash', label: 'Review listings' }] : []),
  ];

  const soft = dark ? 'text-white/85 hover:bg-white/12 hover:text-white' : 'text-stone-700 hover:bg-stone-200/70';
  const mobileLink = 'block py-2.5 text-lg font-medium';
  const close = () => setIsOpen(false);

  return (
    <header className={`sticky top-0 z-50 ${dark ? 'bg-brand-950 text-white' : 'bg-paper border-b border-stone-300 text-stone-900'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        <Logo className="" />

        <nav aria-label="Browse" className="hidden md:flex items-center gap-1 mr-auto">
          {BROWSE_LINKS.map(({ to, label }) => {
            const current = pathname + search === to;
            return (
              <Link
                key={to}
                to={to}
                aria-current={current ? 'page' : undefined}
                className={`px-4 py-2 rounded-full font-medium transition-colors ${current ? 'bg-stone-200 text-stone-900' : soft}`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <Link to="/favorites" aria-label="Saved homes" className={`p-2.5 rounded-full transition-colors ${soft}`}>
            <Heart aria-hidden="true" className="w-5 h-5" />
          </Link>
          {user ? (
            <AccountMenu user={user} links={accountLinks} onLogout={handleLogout} className={soft} />
          ) : (
            <Link to="/login" className={`px-4 py-2 rounded-full font-semibold transition-colors ${soft}`}>Log in</Link>
          )}
          <Link to="/post-property" className={`px-5 py-2.5 rounded-full font-semibold transition-colors ${dark ? 'bg-lamp text-stone-900 hover:bg-white' : 'bg-brand-600 text-white hover:bg-brand-700'}`}>
            Post property
          </Link>
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Menu"
          aria-expanded={isOpen}
          className="md:hidden p-2 -mr-2"
        >
          {isOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>

      {isOpen && (
        <nav aria-label="Menu" className={`enter md:hidden border-t px-4 py-4 ${dark ? 'border-white/15' : 'border-stone-300'}`}>
          {BROWSE_LINKS.map(({ to, label }) => (
            <Link key={to} to={to} onClick={close} className={mobileLink}>{label}</Link>
          ))}
          <hr className={`my-3 ${dark ? 'border-white/15' : 'border-stone-300'}`} />
          <Link to="/favorites" onClick={close} className={mobileLink}>Saved homes</Link>
          {user && accountLinks.map(({ to, label }) => (
            <Link key={to} to={to} onClick={close} className={mobileLink}>{label}</Link>
          ))}
          {user ? (
            <button onClick={handleLogout} className={`${mobileLink} w-full text-left ${dark ? 'text-lamp' : 'text-brick-700'}`}>Log out</button>
          ) : (
            <Link to="/login" onClick={close} className={mobileLink}>Log in</Link>
          )}
          <Link to="/post-property" onClick={close} className={`block mt-3 px-4 py-3 rounded-full text-center font-semibold ${dark ? 'bg-lamp text-stone-900' : 'bg-brand-600 text-white'}`}>
            Post property
          </Link>
        </nav>
      )}
    </header>
  );
}

export default Navbar;
