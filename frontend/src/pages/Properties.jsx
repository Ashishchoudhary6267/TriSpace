import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { X } from 'lucide-react';
import Navbar from '../components/Navbar';
import PropertyCard from '../components/PropertyCard';
import { getAllProperties } from '../api/properties';
import { useFavorites } from '../hooks/useFavorites';
import { getAreaName } from '../utils/areas';
import { CITIES, PROPERTY_TYPES, RENT_LIMITS } from '../utils/constants';

function Properties() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const { favorites, toggleFavorite } = useFavorites();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters live in the URL, so results can be shared and the back button works
  const filters = {
    searchTerm: searchParams.get('searchTerm') || '',
    type: searchParams.get('type') || 'All',
    city: searchParams.get('city') || 'All',
    maxRent: searchParams.get('maxRent') || 'All',
    // Set by tapping a sector on the homepage map
    area: searchParams.get('area') || ''
  };

  useEffect(() => {
    getAllProperties()
      .then(setProperties)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const term = filters.searchTerm.trim().toLowerCase();
  const filteredProperties = properties.filter((prop) =>
    (!term || [prop.title, prop.type, prop.address?.sectorOrPhase, prop.address?.city]
      .some((text) => text?.toLowerCase().includes(term))) &&
    (filters.type === 'All' || prop.type === filters.type) &&
    (filters.city === 'All' || prop.address?.city === filters.city) &&
    (!filters.area || getAreaName(prop.address) === filters.area) &&
    (filters.maxRent === 'All' || prop.monthlyRent <= Number(filters.maxRent))
  );

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value && value !== 'All') next.set(name, value);
      else next.delete(name);
      // Areas belong to one city, so a new city starts fresh
      if (name === 'city') next.delete('area');
      return next;
    }, { replace: true });
  };

  const handleClearFilters = () => setSearchParams({}, { replace: true });

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Page Header */}
      <div className="border-b border-stone-300 py-8 sm:py-12 w-full">
        <div className="w-full px-4 sm:px-6 lg:px-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 mb-2">Find Your Perfect Property</h1>
          <p className="text-stone-600 text-base sm:text-lg">Every listing is reviewed by an admin before it goes live</p>
        </div>
      </div>

      {/* Filters Section */}
      <div className="w-full px-4 sm:px-6 lg:px-12 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 border border-stone-200 mb-8">
          <h2 className="text-xl font-bold text-stone-900 mb-6">Filter Properties</h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">Search</label>
              <input
                type="text"
                name="searchTerm"
                placeholder="Title, location..."
                value={filters.searchTerm}
                onChange={handleFilterChange}
                className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none text-sm sm:text-base"
              />
            </div>

            {/* Type Filter */}
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">Type</label>
              <select
                name="type"
                value={filters.type}
                onChange={handleFilterChange}
                className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white text-sm sm:text-base"
              >
                <option value="All">All Types</option>
                {PROPERTY_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </div>

            {/* City Filter */}
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">City</label>
              <select
                name="city"
                value={filters.city}
                onChange={handleFilterChange}
                className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white text-sm sm:text-base"
              >
                <option value="All">All Cities</option>
                {CITIES.map((city) => <option key={city} value={city}>{city}</option>)}
              </select>
            </div>

            {/* Max Rent Filter */}
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-2">Max Rent</label>
              <select
                name="maxRent"
                value={filters.maxRent}
                onChange={handleFilterChange}
                className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white text-sm sm:text-base"
              >
                <option value="All">Any Budget</option>
                {RENT_LIMITS.map((rent) => <option key={rent} value={rent}>Up to ₹{rent.toLocaleString('en-IN')}</option>)}
              </select>
            </div>

            {/* Clear Button */}
            <div className="flex items-end">
              <button
                onClick={handleClearFilters}
                className="w-full px-4 py-3 bg-stone-200 text-stone-700 font-semibold rounded-lg hover:bg-stone-300 transition text-sm sm:text-base"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>

        {/* Results Summary */}
        <div className="mb-6">
          <p className="text-stone-600 font-semibold text-sm sm:text-base">
            Showing <span className="text-brand-600">{filteredProperties.length}</span> properties
          </p>
        </div>

        {filters.area && (
          <button
            onClick={() => handleFilterChange({ target: { name: 'area', value: '' } })}
            aria-label={`Remove filter: ${filters.area}`}
            className="mb-6 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-brand-600 text-white font-semibold hover:bg-brand-700 transition"
          >
            {filters.area} <X aria-hidden="true" className="w-4 h-4" />
          </button>
        )}

        {/* Loading State */}
        {loading && (
          <div className="text-center py-16">
            <div className="inline-block text-4xl mb-4">🔄</div>
            <p className="text-stone-600 text-lg">Loading properties...</p>
          </div>
        )}

        {/* No Results */}
        {error && <p className="text-center py-16 text-red-600 font-semibold">{error}</p>}
        {!loading && !error && filteredProperties.length === 0 && (
          <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-stone-300">
            <p className="text-4xl mb-4">🔍</p>
            <p className="text-stone-600 text-lg font-semibold">No properties found</p>
            <p className="text-stone-500">Try adjusting your filters</p>
            <button
              onClick={handleClearFilters}
              className="mt-4 px-6 py-2 bg-brand-600 text-white font-semibold rounded-lg hover:bg-brand-700 transition"
            >
              Clear All Filters
            </button>
          </div>
        )}

        {/* Properties Grid */}
        {!loading && filteredProperties.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-12">
            {filteredProperties.map((property) => (
              <PropertyCard
                key={property._id}
                property={property}
                isFavorite={favorites.includes(property._id)}
                onFavoriteClick={toggleFavorite}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Properties;
