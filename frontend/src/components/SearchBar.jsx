import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { CITIES, PROPERTY_TYPES, RENT_LIMITS } from '../utils/constants';

const FIELD = 'w-full h-12 px-3 rounded-lg bg-white border border-stone-300 text-stone-900';
const LABEL = 'block mb-1.5 text-sm font-semibold';

function SearchBar() {
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    for (const [name, value] of new FormData(e.currentTarget)) {
      if (value.trim()) params.set(name, value.trim());
    }
    navigate(`/properties?${params}`);
  };

  return (
    <form onSubmit={handleSubmit} role="search" className="grid grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto] gap-3 items-end">
      <div className="col-span-2 lg:col-span-1">
        <label htmlFor="searchTerm" className={LABEL}>Sector, area or title</label>
        <input id="searchTerm" name="searchTerm" type="text" placeholder="e.g. IT Park" className={FIELD} />
      </div>
      <div>
        <label htmlFor="city" className={LABEL}>City</label>
        <select id="city" name="city" className={FIELD}>
          <option value="">All cities</option>
          {CITIES.map((city) => <option key={city} value={city}>{city}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="type" className={LABEL}>Type</label>
        <select id="type" name="type" className={FIELD}>
          <option value="">All types</option>
          {PROPERTY_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="maxRent" className={LABEL}>Budget</label>
        <select id="maxRent" name="maxRent" className={FIELD}>
          <option value="">Any budget</option>
          {RENT_LIMITS.map((rent) => <option key={rent} value={rent}>Up to ₹{rent.toLocaleString('en-IN')}</option>)}
        </select>
      </div>
      <button type="submit" className="h-12 px-6 rounded-lg bg-stone-900 text-white font-semibold hover:bg-stone-700 transition-colors inline-flex items-center justify-center gap-2">
        <Search aria-hidden="true" className="w-4 h-4" /> Search
      </button>
    </form>
  );
}

export default SearchBar;
