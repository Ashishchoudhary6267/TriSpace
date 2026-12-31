import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { getImageUrl } from '../api/client';
import { formatCurrency, getBhkLabel } from '../utils/helpers';

function PropertyCard({ property, onFavoriteClick, isFavorite }) {
  const [imageError, setImageError] = useState(false);
  const image = property.image || property.images?.[0];
  const location = [property.address?.sectorOrPhase, property.address?.city].filter(Boolean).join(', ');
  const facts = [property.type, getBhkLabel(property.bhk), property.size && `${property.size} sq ft`].filter(Boolean);

  return (
    <article className="relative group">
      <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-stone-300">
        <img
          src={!imageError && image ? getImageUrl(image) : '/my-property.png'}
          alt=""
          loading="lazy"
          onError={() => setImageError(true)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <button
          onClick={() => onFavoriteClick(property._id)}
          aria-label={isFavorite ? 'Remove from saved homes' : 'Save this home'}
          className="absolute z-10 top-3 right-3 w-10 h-10 rounded-full bg-white flex items-center justify-center hover:bg-stone-100 transition-colors"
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
    </article>
  );
}

export default PropertyCard;
