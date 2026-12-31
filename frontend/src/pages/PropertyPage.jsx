import { useState, useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getImageUrl } from '../api/client';
import { getProperty, getOwnerContact } from '../api/properties';
import { useAuth } from '../hooks/useAuth';
import { useFavorites } from '../hooks/useFavorites';
import { formatCurrency } from '../utils/helpers';

const bhkLabel = (bhk) => (bhk === 'Studio' ? 'Studio' : `${bhk === '4' ? '4+' : bhk} BHK`);

function Gallery({ property }) {
  const images = property.images?.length > 0 ? property.images : [property.image].filter(Boolean);
  const [selected, setSelected] = useState(0);

  return (
    <div>
      <img
        src={getImageUrl(images[selected]) || '/my-property.png'}
        alt={images.length > 0 ? `${property.title}, photo ${selected + 1} of ${images.length}` : ''}
        className="w-full h-72 sm:h-[28rem] object-cover rounded-2xl bg-gray-200"
      />
      {images.length > 1 && (
        <div className="flex gap-3 mt-3 overflow-x-auto p-1">
          {images.map((img, index) => (
            <button
              key={img}
              onClick={() => setSelected(index)}
              aria-label={`Show photo ${index + 1}`}
              aria-current={index === selected}
              className={`flex-shrink-0 rounded-lg overflow-hidden ring-2 ${index === selected ? 'ring-blue-600' : 'ring-transparent hover:ring-gray-300'}`}
            >
              <img src={getImageUrl(img)} alt="" className="w-24 h-16 object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ShareButtons({ property }) {
  const [copied, setCopied] = useState(false);
  const url = `${window.location.origin}/property/${property._id}`;
  const text = `${property.title}, ${formatCurrency(property.monthlyRent)} per month in ${property.address?.sectorOrPhase}, ${property.address?.city}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // The clipboard is blocked on non-HTTPS sites
      window.prompt('Copy this link:', url);
    }
  };

  const style = 'flex-1 px-4 py-2 text-center font-semibold rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition';
  return (
    <div className="flex gap-2">
      <button onClick={copyLink} className={style}>{copied ? 'Link copied' : 'Copy link'}</button>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={style}
      >
        Share on WhatsApp
      </a>
    </div>
  );
}

function ContactOwner({ property }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const [contact, setContact] = useState(null);
  const [error, setError] = useState('');

  // Contact details are only sent to logged-in users
  useEffect(() => {
    if (!isAuthenticated) return;
    let ignore = false;
    getOwnerContact(property._id)
      .then((data) => !ignore && setContact(data))
      .catch((err) => !ignore && setError(err.message));
    return () => { ignore = true; };
  }, [isAuthenticated, property._id]);

  if (!isAuthenticated) {
    return (
      <Link
        to="/"
        state={{ from: location.pathname }}
        className="block w-full px-4 py-3 bg-blue-600 text-white text-center font-bold rounded-lg hover:bg-blue-700 transition"
      >
        Log in to contact the owner
      </Link>
    );
  }
  if (error) return <p className="text-red-600">{error}</p>;
  if (!contact) return <p className="text-gray-500">Loading contact details...</p>;

  const message = `Hi ${contact.name}, I'm interested in "${property.title}" on TriSpace: ${window.location.origin}/property/${property._id}`;
  return (
    <div className="space-y-3">
      {contact.phone && (
        <>
          <a
            href={`https://wa.me/${contact.phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full px-4 py-3 bg-emerald-700 text-white text-center font-bold rounded-lg hover:bg-emerald-800 transition"
          >
            WhatsApp owner
          </a>
          <a href={`tel:${contact.phone}`} className="block w-full px-4 py-3 border border-blue-600 text-blue-600 text-center font-bold rounded-lg hover:bg-blue-50 transition">
            Call {contact.phone}
          </a>
        </>
      )}
      <a href={`mailto:${contact.email}`} className="block text-center text-blue-600 font-semibold hover:underline break-words">
        {contact.email}
      </a>
    </div>
  );
}

function PropertyDetails({ property }) {
  const { favorites, toggleFavorite } = useFavorites();
  const isFavorite = favorites.includes(property._id);
  const { electricity, rules } = property;

  const facts = [
    ['Type', property.type],
    ['Layout', property.bhk && bhkLabel(property.bhk)],
    ['Size', property.size && `${property.size} sq ft`],
    ['Electricity', electricity?.isIncluded ? 'Included in rent' : electricity?.perUnitRate ? `₹${electricity.perUnitRate} per unit` : 'Charged separately'],
    ['Open to', rules?.genderAllowed || 'Anyone'],
    ['Curfew', rules?.hasCurfew ? 'Yes' : 'No'],
  ].filter(([, value]) => value);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-8 min-w-0">
        <Gallery property={property} />

        <dl className="grid grid-cols-2 sm:grid-cols-3 gap-6 bg-white p-6 rounded-2xl border border-gray-200">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-gray-500">{label}</dt>
              <dd className="font-bold text-gray-900">{value}</dd>
            </div>
          ))}
        </dl>

        {property.description && (
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">About this home</h2>
            <p className="text-gray-700 whitespace-pre-line break-words max-w-prose">{property.description}</p>
          </section>
        )}

        {property.amenities?.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Amenities</h2>
            <ul className="flex flex-wrap gap-2">
              {property.amenities.map((amenity, index) => (
                <li key={index} className="px-3 py-1 rounded-full bg-gray-200 text-gray-800 font-medium">{amenity}</li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <aside className="bg-white p-6 rounded-2xl border border-gray-200 h-fit lg:sticky lg:top-28 space-y-5 order-first lg:order-none">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 break-words">{property.title}</h1>
          <p className="text-gray-600 mt-1">{property.address?.sectorOrPhase}, {property.address?.city}</p>
        </div>
        <p>
          <span className="text-3xl font-bold text-gray-900">{formatCurrency(property.monthlyRent)}</span>
          <span className="text-gray-600"> per month</span>
        </p>
        {property.owner?.name && <p className="text-gray-600">Listed by {property.owner.name}</p>}
        <ContactOwner property={property} />
        <hr className="border-gray-200" />
        <button
          onClick={() => toggleFavorite(property._id)}
          className="w-full px-4 py-2 font-semibold rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition"
        >
          {isFavorite ? '❤️ Saved' : '🤍 Save this home'}
        </button>
        <ShareButtons property={property} />
      </aside>
    </div>
  );
}

function PropertyPage() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const previousTitle = document.title;
    let ignore = false;
    getProperty(id)
      .then((data) => {
        if (ignore) return;
        setProperty(data);
        document.title = `${data.title} | TriSpace`;
      })
      .catch((err) => !ignore && setError(err.message));
    return () => {
      ignore = true;
      document.title = previousTitle;
    };
  }, [id]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to="/properties" className="inline-block mb-6 text-blue-600 font-semibold hover:underline">← All properties</Link>
        {error && (
          <div className="text-center py-16">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{error}</h1>
            <Link to="/properties" className="text-blue-600 font-semibold hover:underline">Browse homes that are available now</Link>
          </div>
        )}
        {!error && !property && <p className="text-gray-600">Loading property...</p>}
        {!error && property && <PropertyDetails property={property} />}
      </div>
    </div>
  );
}

export default PropertyPage;
