import { Link } from 'react-router-dom';
import Logo from './Logo';
import { CITIES } from '../utils/constants';

const GROUPS = [
  ['Homes by city', CITIES.map((city) => [city, `/properties?city=${city}`])],
  ['Homes by type', [['Flats', '/properties?type=Flat'], ['Rooms', '/properties?type=Room'], ['PGs', '/properties?type=PG'], ['Houses', '/properties?type=House']]],
  ['Your account', [['Saved homes', '/favorites'], ['My Listings', '/my-listings'], ['Post property', '/post-property']]],
];

function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-2 lg:grid-cols-5 gap-8">
        <div className="col-span-2">
          <Logo className="text-white" />
          <p className="mt-3 max-w-xs">Homes to rent in Chandigarh, Mohali and Panchkula.</p>
        </div>
        {GROUPS.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <p className="font-semibold text-white mb-3">{title}</p>
            <ul className="space-y-2">
              {links.map(([label, to]) => (
                <li key={to}><Link to={to} className="hover:text-white hover:underline underline-offset-4">{label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="py-5 text-sm border-t border-stone-700">© {new Date().getFullYear()} TriSpace</p>
      </div>
    </footer>
  );
}

export default Footer;
