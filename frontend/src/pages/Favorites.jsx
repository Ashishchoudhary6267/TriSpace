import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import EmptyState from '../components/EmptyState';
import PropertyCard from '../components/PropertyCard';
import { getFavoriteProperties, togglePropertyFavorite } from '../api/properties';
import { useToast } from '../hooks/useToast';
import { LINK } from '../utils/styles';

function Favorites() {
  const toast = useToast();
  const [properties, setProperties] = useState([]);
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
      toast.success('Removed from saved homes');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <PageLayout>
      <h1 className="text-4xl sm:text-5xl font-bold mb-8">Saved homes</h1>
      {loading && <p className="text-stone-600">Loading saved homes...</p>}
      {error && <p role="alert" className="font-semibold text-brick-700">{error}</p>}
      {!loading && !error && properties.length === 0 && (
        <EmptyState title="You haven't saved any homes yet">
          Tap the heart on a home to keep it here. <Link to="/properties" className={LINK}>Browse homes</Link>
        </EmptyState>
      )}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
        {properties.map((property) => (
          <PropertyCard key={property._id} property={property} isFavorite onFavoriteClick={handleRemove} />
        ))}
      </div>
    </PageLayout>
  );
}

export default Favorites;
