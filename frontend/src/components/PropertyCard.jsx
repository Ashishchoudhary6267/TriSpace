import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import PropertyPhoto from './PropertyPhoto';
import Tilt from './Tilt';
import { formatCurrency, getBhkLabel } from '../utils/helpers';

function PropertyCard({ property, onFavoriteClick, isFavorite }) {
  const location = [property.address?.sectorOrPhase, property.address?.city].filter(Boolean).join(', ');
  const facts = [property.type, getBhkLabel(property.bhk), property.size && `${property.size} sq ft`].filter(Boolean);

  return (
    <article className="reveal group">
      <Tilt>
      <div className="tilt-photo relative aspect-[4/3] rounded-3xl overflow-hidden bg-stone-300">
        <PropertyPhoto src={property.image || property.images?.[0]} loading="lazy" className="w-full h-full transition-transform duration-700 ease-out group-hover:scale-105" />
        <button
          onClick={() => onFavoriteClick(property._id)}
          aria-label={isFavorite ? 'Remove from saved homes' : 'Save this home'}
          className="absolute z-10 top-3 right-3 w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-md hover:scale-110 active:scale-90 transition-transform"
        >
          <Heart aria-hidden="true" className={`w-5 h-5 ${isFavorite ? 'fill-brick-500 text-brick-500' : 'text-stone-800'}`} />
        </button>
      </div>

      <div className="pt-3">
        <p>
          <span className="font-display text-2xl font-bold tracking-tight">{formatCurrency(property.monthlyRent)}</span>
          <span className="text-stone-600"> per month</span>
        </p>
        <h3 className="mt-0.5 text-lg font-semibold tracking-normal truncate">
          {/* The link covers the whole card */}
          <Link to={`/property/${property._id}`} className="after:absolute after:inset-0 group-hover:underline underline-offset-4">
            {property.title}
          </Link>
        </h3>
        <p className="text-stone-700 truncate">{location || 'Location not given'}</p>
        <p className="text-stone-600 text-sm">{facts.join(', ')}</p>
      </div>
      </Tilt>
    </article>
  );
}

export default PropertyCard;
