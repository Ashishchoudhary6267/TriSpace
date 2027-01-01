import { useState, useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Heart, Link2, Mail, MessageCircle, Phone, Share2 } from 'lucide-react';
import PageLayout from '../components/PageLayout';
import EmptyState from '../components/EmptyState';
import SectorLocator from '../components/SectorLocator';
import { getImageUrl } from '../api/client';
import { getProperty, getOwnerContact } from '../api/properties';
import { useAuth } from '../hooks/useAuth';
import { useFavorites } from '../hooks/useFavorites';
import { formatCurrency, getBhkLabel, getRentalTerms } from '../utils/helpers';
import { CHANDIGARH_GRID, CHANDIGARH_LANDMARKS, getAreaName } from '../utils/areas';
import { LINK, OUTLINE, PRIMARY } from '../utils/styles';

function Gallery({ property }) {
  const images = property.images?.length > 0 ? property.images : [property.image].filter(Boolean);
  const [selected, setSelected] = useState(0);

  return (
    <div>
      <img
        src={getImageUrl(images[selected]) || '/my-property.jpg'}
        alt={images.length > 0 ? `${property.title}, photo ${selected + 1} of ${images.length}` : ''}
        className="w-full aspect-[4/3] sm:aspect-[16/10] object-cover rounded-lg bg-stone-300"
      />
      {images.length > 1 && (
        <div className="flex gap-3 mt-3 overflow-x-auto p-1">
          {images.map((img, index) => (
            <button
              key={img}
              onClick={() => setSelected(index)}
              aria-label={`Show photo ${index + 1}`}
              aria-current={index === selected}
              className={`flex-shrink-0 rounded-lg overflow-hidden ring-2 ${index === selected ? 'ring-brick-600' : 'ring-transparent hover:ring-stone-300'}`}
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

  return (
    <div className="flex flex-wrap gap-x-6 gap-y-3">
      <button onClick={copyLink} className={`${LINK} inline-flex items-center gap-2`}>
        <Link2 aria-hidden="true" className="w-4 h-4" /> {copied ? 'Link copied' : 'Copy link'}
      </button>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={`${LINK} inline-flex items-center gap-2`}
      >
        <Share2 aria-hidden="true" className="w-4 h-4" /> Share on WhatsApp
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
        to="/login"
        state={{ from: location.pathname }}
        className={`${PRIMARY} w-full`}
      >
        Log in to contact the owner
      </Link>
    );
  }
  if (error) return <p role="alert" className="font-semibold text-brick-700">{error}</p>;
  if (!contact) return <p className="text-stone-500">Loading contact details...</p>;

  const message = `Hi ${contact.name}, I'm interested in "${property.title}" on TriSpace: ${window.location.origin}/property/${property._id}`;
  return (
    <div className="space-y-3">
      {contact.phone && (
        <>
          <a
            href={`https://wa.me/${contact.phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`${PRIMARY} w-full`}
          >
            <MessageCircle aria-hidden="true" className="w-5 h-5" /> WhatsApp owner
          </a>
          <a href={`tel:${contact.phone}`} className={`${OUTLINE} w-full`}>
            <Phone aria-hidden="true" className="w-5 h-5" /> Call {contact.phone}
          </a>
        </>
      )}
      <a href={`mailto:${contact.email}`} className={`${LINK} flex items-center gap-2 min-w-0`}>
        <Mail aria-hidden="true" className="w-4 h-4 flex-shrink-0" /> <span className="truncate">{contact.email}</span>
      </a>
    </div>
  );
}

/**
 * Marks the home's sector on the city plan. Only Chandigarh has a drawn plan.
 */
function Whereabouts({ address }) {
  const sector = Number(getAreaName(address).replace('Sector ', ''));
  if (address?.city !== 'Chandigarh' || !CHANDIGARH_GRID.flat().includes(sector)) return null;
  return (
    <section>
      <h2 className="text-2xl font-bold mb-4">Where it is</h2>
      <SectorLocator sector={sector} className="max-w-md" />
      <p className="mt-3 text-sm text-stone-600">
        Sector {sector}{CHANDIGARH_LANDMARKS[sector] && `, home to ${CHANDIGARH_LANDMARKS[sector]}`}. Plan not to scale.
      </p>
    </section>
  );
}

function PropertyDetails({ property }) {
  const { favorites, toggleFavorite } = useFavorites();
  const isFavorite = favorites.includes(property._id);

  const facts = [
    ['Type', property.type],
    ['Layout', getBhkLabel(property.bhk)],
    ['Size', property.size && `${property.size} sq ft`],
    ...getRentalTerms(property),
  ].filter(([, value]) => value);

  return (
    <div className="grid lg:grid-cols-3 gap-x-12 gap-y-10 items-start">
      <div className="lg:col-span-2 min-w-0">
        <Gallery property={property} />
      </div>

      <aside className="lg:row-span-2 lg:sticky lg:top-24 space-y-6 min-w-0">
        <div>
          <h1 className="text-4xl font-bold break-words">{property.title}</h1>
          <p className="mt-2 text-lg text-stone-700">{property.address?.sectorOrPhase}, {property.address?.city}</p>
        </div>
        <p className="border-t-4 border-stone-900 pt-4">
          <span className="font-display text-4xl font-bold tracking-tight">{formatCurrency(property.monthlyRent)}</span>
          <span className="text-stone-600"> per month</span>
          {property.owner?.name && <span className="block mt-1 text-stone-700">Listed by {property.owner.name}</span>}
        </p>
        <ContactOwner property={property} />
        <div className="border-t border-stone-300 pt-5 space-y-4">
          <button onClick={() => toggleFavorite(property._id)} className={`${LINK} inline-flex items-center gap-2`}>
            <Heart aria-hidden="true" className={`w-4 h-4 ${isFavorite ? 'fill-brick-500 text-brick-500' : ''}`} />
            {isFavorite ? 'Saved' : 'Save this home'}
          </button>
          <ShareButtons property={property} />
        </div>
      </aside>

      <div className="lg:col-span-2 space-y-10 min-w-0">
        <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-5 border-y border-stone-300 py-6">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-stone-600">{label}</dt>
              <dd className="text-lg font-semibold">{value}</dd>
            </div>
          ))}
        </dl>

        {property.description && (
          <section>
            <h2 className="text-2xl font-bold mb-3">About this home</h2>
            <p className="text-lg whitespace-pre-line break-words max-w-prose">{property.description}</p>
          </section>
        )}

        {property.amenities?.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold mb-3">Amenities</h2>
            <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-2 text-lg">
              {property.amenities.map((amenity, index) => <li key={index} className="break-words">{amenity}</li>)}
            </ul>
          </section>
        )}

        <Whereabouts address={property.address} />
      </div>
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
    <PageLayout>
      {error && (
        <EmptyState title={error}>
          <Link to="/properties" className={LINK}>Browse homes that are available now</Link>
        </EmptyState>
      )}
      {!error && !property && <p className="text-stone-600">Loading home...</p>}
      {!error && property && <PropertyDetails property={property} />}
    </PageLayout>
  );
}

export default PropertyPage;
