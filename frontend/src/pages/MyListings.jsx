import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import RejectionReason from '../components/RejectionReason';
import { getImageUrl } from '../api/client';
import { getMyProperties, setPropertyRented, deleteMyProperty } from '../api/properties';
import { formatCurrency } from '../utils/helpers';

const STATUS = {
  Pending: { label: 'In review', style: 'bg-amber-100 text-amber-800', note: 'An admin needs to approve this before tenants can see it.' },
  Approved: { label: 'Live', style: 'bg-green-100 text-green-800', note: 'Tenants can see this listing.' },
  Rented: { label: 'Rented', style: 'bg-stone-200 text-stone-800', note: 'Hidden from search. Make it available again at any time.' },
  Rejected: { label: 'Rejected', style: 'bg-red-100 text-red-800', note: 'Edit the listing to send it for review again.' },
};

const BUTTON = 'px-4 py-2 font-semibold rounded-lg border transition disabled:opacity-50';

function MyListings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    getMyProperties()
      .then(setListings)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const run = async (id, action) => {
    setBusyId(id);
    try {
      await action();
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleRented = (listing) => run(listing._id, async () => {
    const { property } = await setPropertyRented(listing._id, listing.status !== 'Rented');
    setListings((prev) => prev.map((p) => (p._id === property._id ? property : p)));
  });

  const handleDelete = (listing) => {
    if (!window.confirm(`Delete "${listing.title}"? This cannot be undone.`)) return;
    run(listing._id, async () => {
      await deleteMyProperty(listing._id);
      setListings((prev) => prev.filter((p) => p._id !== listing._id));
    });
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-stone-900">My Listings</h1>
          <Link to="/post-property" className="px-6 py-3 bg-brand-600 text-white font-semibold rounded-lg hover:bg-brand-700 transition">
            Add a listing
          </Link>
        </div>

        {loading && <p className="text-stone-600">Loading your listings...</p>}
        {error && <p className="text-red-600 font-semibold">{error}</p>}

        {!loading && !error && listings.length === 0 && (
          <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-stone-300">
            <p className="text-stone-600 text-lg font-semibold">You haven't listed a property yet</p>
          </div>
        )}

        <ul className="space-y-4">
          {listings.map((listing) => {
            const status = STATUS[listing.status];
            const image = listing.image || listing.images?.[0];
            const busy = busyId === listing._id;
            return (
              <li key={listing._id} className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-6 flex flex-col sm:flex-row gap-4 sm:gap-6">
                <img
                  src={getImageUrl(image) || '/my-property.png'}
                  alt=""
                  className="w-full sm:w-48 h-40 sm:h-36 object-cover rounded-xl flex-shrink-0 bg-stone-100"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-3 mb-1">
                    <h2 className="text-xl font-bold text-stone-900 break-words min-w-0">{listing.title}</h2>
                    <span className={`px-3 py-1 rounded-full text-sm font-bold ${status.style}`}>{status.label}</span>
                  </div>
                  <p className="text-stone-600">
                    {listing.type} in {listing.address?.sectorOrPhase}, {listing.address?.city}
                  </p>
                  <p className="font-bold text-stone-900 mt-1">{formatCurrency(listing.monthlyRent)} per month</p>
                  <p className="text-sm text-stone-500 mt-1 mb-3">{status.note}</p>
                  <RejectionReason listing={listing} />

                  <div className="flex flex-wrap gap-2 mt-4">
                    {listing.status === 'Approved' && (
                      <Link to={`/property/${listing._id}`} className={`${BUTTON} border-stone-300 text-stone-700 hover:bg-stone-50`}>
                        View and share
                      </Link>
                    )}
                    <Link to={`/my-listings/${listing._id}/edit`} className={`${BUTTON} border-stone-300 text-stone-700 hover:bg-stone-50`}>
                      Edit
                    </Link>
                    {(listing.status === 'Approved' || listing.status === 'Rented') && (
                      <button onClick={() => handleRented(listing)} disabled={busy} className={`${BUTTON} border-brand-600 text-brand-600 hover:bg-brand-50`}>
                        {listing.status === 'Rented' ? 'Make available' : 'Mark as rented'}
                      </button>
                    )}
                    <button onClick={() => handleDelete(listing)} disabled={busy} className={`${BUTTON} border-red-200 text-red-600 hover:bg-red-50`}>
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export default MyListings;
