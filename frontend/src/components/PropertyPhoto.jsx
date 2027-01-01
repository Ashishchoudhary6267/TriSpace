import { useState } from 'react';
import { getImageUrl } from '../api/client';

/**
 * A home's photo. Says so plainly when there isn't one, or it can't be loaded.
 * 'small' drops the words for thumbnails.
 */
function PropertyPhoto({ src, alt = '', small = false, className = '', ...props }) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (src && failedSrc !== src) {
    return <img src={getImageUrl(src)} alt={alt} onError={() => setFailedSrc(src)} className={`object-cover ${className}`} {...props} />;
  }
  return (
    <div className={`flex flex-col items-center justify-center gap-3 bg-brand-100 text-brand-800 ${className}`}>
      <svg viewBox="0 0 64 56" aria-hidden="true" className={small ? 'w-7' : 'w-20'}>
        <path d="M32 4 58 18 32 32 6 18Z" className="fill-brand-300" />
        <path d="M6 18 32 32V52L6 38Z" className="fill-brand-500" />
        <path d="M58 18 32 32V52L58 38Z" className="fill-brand-700" />
        <path d="M38 35.500 44 32.300V38.300L38 41.500ZM48 30.100 54 26.900V32.900L48 36.100Z" className="fill-lamp" />
      </svg>
      {!small && <span className="font-semibold">No photo yet</span>}
    </div>
  );
}

export default PropertyPhoto;
