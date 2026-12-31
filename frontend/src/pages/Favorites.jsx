import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import PropertyCard from '../components/PropertyCard';
import PropertyDetailsModal from '../components/PropertyDetailsModal';
import { getFavoriteProperties, togglePropertyFavorite } from '../api/properties';

function Favorites() {
  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getFavoriteProperties()
      .then(setProperties)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (propertyId) => {
    try {
      await togglePropertyFavorite(propertyId);
      setProperties((prev) => prev.filter((p) => p._id !== propertyId));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="w-full px-4 sm:px-6 lg:px-12 py-12">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-8">Saved Homes</h1>

        {loading && <p className="text-gray-600">Loading saved homes...</p>}
        {error && <p className="text-red-600 font-semibold">{error}</p>}

        {!loading && !error && properties.length === 0 && (
          <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-gray-300">
            <p className="text-gray-600 text-lg font-semibold mb-4">You haven't saved any homes yet</p>
            <Link to="/properties" className="text-blue-600 font-semibold hover:underline">Browse properties</Link>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {properties.map((property) => (
            <PropertyCard
              key={property._id}
              property={property}
              isFavorite
              onFavoriteClick={handleRemove}
              onDetailsClick={setSelectedProperty}
            />
          ))}
        </div>
      </div>

      {selectedProperty && (
        <PropertyDetailsModal property={selectedProperty} onClose={() => setSelectedProperty(null)} />
      )}
    </div>
  );
}

export default Favorites;
