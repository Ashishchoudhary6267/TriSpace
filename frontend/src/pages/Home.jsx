import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import SearchBar from '../components/SearchBar';
import HowItWorksSection from '../components/HowItWorksSection';
import PropertyCard from '../components/PropertyCard';
import Footer from '../components/Footer';
import { getAllProperties } from '../api/properties';
import { useFavorites } from '../hooks/useFavorites';

const LATEST_COUNT = 8;

function Home() {
  const { favorites, toggleFavorite } = useFavorites();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getAllProperties()
      .then(setProperties)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const latest = [...properties]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, LATEST_COUNT);

  return (
    <div className="min-h-screen">
      <Navbar dark />
      <main>
        <HeroSection properties={properties} loading={loading} error={error} />

        <section aria-label="Search" className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-14">
          <div className="bg-white rounded-3xl p-5 sm:p-7 shadow-xl shadow-brand-900/15">
            <SearchBar />
          </div>
        </section>

        {latest.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-20">
            <div className="flex items-baseline justify-between gap-6 mb-8">
              <h2 className="text-4xl sm:text-5xl font-bold">Just listed</h2>
              <Link to="/properties" className="font-semibold text-brand-700 underline underline-offset-4 whitespace-nowrap">View all</Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
              {latest.map((property) => (
                <PropertyCard
                  key={property._id}
                  property={property}
                  isFavorite={favorites.includes(property._id)}
                  onFavoriteClick={toggleFavorite}
                />
              ))}
            </div>
          </section>
        )}

        <div className={latest.length > 0 ? '' : 'pt-20'}><HowItWorksSection /></div>
      </main>
      <Footer />
    </div>
  );
}

export default Home;
