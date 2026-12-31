import { Link } from 'react-router-dom';

/**
 * Three plots of a city block, for the three cities of Tricity
 */
function Logo({ className = 'text-stone-900' }) {
  return (
    <Link to="/" className={`inline-flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight ${className}`}>
      <svg viewBox="0 0 32 32" className="w-7 h-7" aria-hidden="true">
        <rect x="2" y="2" width="13" height="13" rx="2" className="fill-brand-500" />
        <rect x="17" y="2" width="13" height="13" rx="2" className="fill-brand-500" />
        <rect x="2" y="17" width="13" height="13" rx="2" className="fill-brick-500" />
      </svg>
      TriSpace
    </Link>
  );
}

export default Logo;
