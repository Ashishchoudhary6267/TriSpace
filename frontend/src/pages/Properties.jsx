import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { X } from 'lucide-react';
import PageLayout from '../components/PageLayout';
import EmptyState from '../components/EmptyState';
import PropertyCard from '../components/PropertyCard';
import SectorMap from '../components/SectorMap';
import { getAllProperties } from '../api/properties';
import { useFavorites } from '../hooks/useFavorites';
import { getAreaName, groupByArea } from '../utils/areas';
import { CITIES, PROPERTY_TYPES, RENT_LIMITS } from '../utils/constants';
import { FIELD, LABEL, LINK, OUTLINE } from '../utils/styles';

const HEADINGS = { Flat: 'Flats', Room: 'Rooms', PG: 'PGs', House: 'Houses' };

function Properties() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const { favorites, toggleFavorite } = useFavorites();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showMap, setShowMap] = useState(false); // Only used on small screens

  // Filters live in the URL, so results can be shared and the back button works
  const get = (name) => searchParams.get(name) || '';
  const filters = { searchTerm: get('searchTerm'), type: get('type'), city: get('city'), maxRent: get('maxRent'), area: get('area') };

  useEffect(() => {
    getAllProperties()
      .then(setProperties)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const term = filters.searchTerm.trim().toLowerCase();
  // Every filter except the sector, so the map shows what each sector would give
  const beforeArea = properties.filter((prop) =>
    (!term || [prop.title, prop.type, prop.address?.sectorOrPhase, prop.address?.city]
      .some((text) => text?.toLowerCase().includes(term))) &&
    (!filters.type || prop.type === filters.type) &&
    (!filters.city || prop.address?.city === filters.city) &&
    (!filters.maxRent || prop.monthlyRent <= Number(filters.maxRent))
  );
  const results = filters.area ? beforeArea.filter((prop) => getAreaName(prop.address) === filters.area) : beforeArea;

  const setFilter = (name, value) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(name, value);
      else next.delete(name);
      // Areas belong to one city, so a new city starts fresh
      if (name === 'city') next.delete('area');
      return next;
    }, { replace: true });
  };

  const handleChange = (e) => setFilter(e.target.name, e.target.value);
  const clearFilters = () => setSearchParams({}, { replace: true });
  const hasFilters = Object.values(filters).some(Boolean);
  const place = [filters.area, filters.city].filter(Boolean).join(', ') || 'Tricity';

  return (
    <PageLayout>
      <h1 className="text-4xl sm:text-5xl font-bold">{HEADINGS[filters.type] || 'Homes'} to rent in {place}</h1>

      <div className="mt-8 grid lg:grid-cols-[22rem_1fr] gap-x-12 gap-y-8 items-start">
        <section aria-label="Filters" className="lg:sticky lg:top-24 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label htmlFor="searchTerm" className={LABEL}>Sector, area or title</label>
              <input id="searchTerm" type="text" name="searchTerm" placeholder="e.g. IT Park" value={filters.searchTerm} onChange={handleChange} className={FIELD} />
            </div>
            <div>
              <label htmlFor="type" className={LABEL}>Type</label>
              <select id="type" name="type" value={filters.type} onChange={handleChange} className={FIELD}>
                <option value="">All types</option>
                {PROPERTY_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="maxRent" className={LABEL}>Budget</label>
              <select id="maxRent" name="maxRent" value={filters.maxRent} onChange={handleChange} className={FIELD}>
                <option value="">Any budget</option>
                {RENT_LIMITS.map((rent) => <option key={rent} value={rent}>Up to ₹{rent.toLocaleString('en-IN')}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label htmlFor="city" className={LABEL}>City</label>
              <select id="city" name="city" value={filters.city} onChange={handleChange} className={FIELD}>
                <option value="">All cities</option>
                {CITIES.map((city) => <option key={city} value={city}>{city}</option>)}
              </select>
            </div>
          </div>

          {filters.city ? (
            <>
              <button onClick={() => setShowMap(!showMap)} aria-expanded={showMap} className={`${OUTLINE} w-full lg:hidden`}>
                {showMap ? 'Hide map' : 'Choose a sector on the map'}
              </button>
              <div className={showMap ? '' : 'hidden lg:block'}>
                <SectorMap
                  compact
                  city={filters.city}
                  areas={groupByArea(beforeArea, filters.city)}
                  selected={filters.area}
                  onSelect={(area) => setFilter('area', area === filters.area ? '' : area)}
                />
              </div>
            </>
          ) : (
            <p className="hidden lg:block text-stone-600">Choose a city to narrow it down by sector.</p>
          )}
        </section>

        <section aria-label="Results" className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 min-h-9 mb-5">
            {!loading && !error && (
              <p aria-live="polite" className="font-semibold">Showing {results.length} {results.length === 1 ? 'home' : 'homes'}</p>
            )}
            {filters.area && (
              <button
                onClick={() => setFilter('area', '')}
                aria-label={`Remove filter: ${filters.area}`}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brick-600 text-white font-semibold hover:bg-brick-700 transition-colors"
              >
                {filters.area} <X aria-hidden="true" className="w-4 h-4" />
              </button>
            )}
            {hasFilters && <button onClick={clearFilters} className={LINK}>Clear filters</button>}
          </div>

          {loading && <p className="text-stone-600">Loading homes...</p>}
          {error && <p role="alert" className="font-semibold text-brick-700">{error}</p>}
          {!loading && !error && results.length === 0 && (
            <EmptyState title="No homes found">
              {hasFilters ? 'Try a higher budget, another sector or fewer filters.' : 'Nothing is listed yet. Check back soon.'}
            </EmptyState>
          )}
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-10">
            {results.map((property) => (
              <PropertyCard key={property._id} property={property} isFavorite={favorites.includes(property._id)} onFavoriteClick={toggleFavorite} />
            ))}
          </div>
        </section>
      </div>
    </PageLayout>
  );
}

export default Properties;
