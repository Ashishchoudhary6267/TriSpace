import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import RejectionReason from '../components/RejectionReason';
import { getImageUrl } from '../api/client';
import { getMyProperties, setPropertyRented, deleteMyProperty } from '../api/properties';
import { useToast } from '../hooks/useToast';
import { formatCurrency } from '../utils/helpers';
import { LINK, PRIMARY } from '../utils/styles';

const STATUS = {
  Pending: { label: 'In review', style: 'bg-stone-300 text-stone-900', note: 'An admin needs to approve this before tenants can see it.' },
  Approved: { label: 'Live', style: 'bg-brand-600 text-white', note: 'Tenants can see this listing.' },
  Rented: { label: 'Rented', style: 'bg-stone-900 text-white', note: 'Hidden from search. Make it available again at any time.' },
  Rejected: { label: 'Rejected', style: 'bg-brick-600 text-white', note: 'Edit the listing to send it for review again.' },
};

function MyListings() {
  const toast = useToast();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [deleting, setDeleting] = useState(null); // The listing being confirmed

  useEffect(() => {
    getMyProperties()
      .then(setListings)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const run = async (id, action) => {
    setBusyId(id);
    try {
      toast.success(await action());
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleRented = (listing) => run(listing._id, async () => {
    const { property } = await setPropertyRented(listing._id, listing.status !== 'Rented');
    setListings((prev) => prev.map((p) => (p._id === property._id ? property : p)));
    return property.status === 'Rented' ? 'Tenants can no longer see this listing' : 'Tenants can see this listing again';
  });

  const handleDelete = () => {
    const { _id } = deleting;
    setDeleting(null);
    run(_id, async () => {
      await deleteMyProperty(_id);
      setListings((prev) => prev.filter((p) => p._id !== _id));
      return 'Your listing was removed';
    });
  };

  return (
    <PageLayout width="medium">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="text-4xl sm:text-5xl font-bold">My listings</h1>
        {listings.length > 0 && <Link to="/post-property" className={PRIMARY}>Add a listing</Link>}
      </div>

      {loading && <p className="text-stone-600">Loading your listings...</p>}
      {error && <p role="alert" className="font-semibold text-brick-700">{error}</p>}
      {!loading && !error && listings.length === 0 && (
        <EmptyState title="You haven't listed a property yet">
          <p className="mb-6">Add photos, the rent and your house rules. Tenants then contact you directly.</p>
          <Link to="/post-property" className={PRIMARY}>Post a property</Link>
        </EmptyState>
      )}

      <ul className="divide-y divide-stone-300 border-y border-stone-300 empty:hidden">
        {listings.map((listing) => {
          const status = STATUS[listing.status];
          const busy = busyId === listing._id;
          return (
            <li key={listing._id} className="py-6 flex flex-col sm:flex-row gap-5 sm:gap-7">
              <img
                src={getImageUrl(listing.image || listing.images?.[0]) || '/my-property.png'}
                alt=""
                className="w-full sm:w-56 aspect-[4/3] object-cover rounded-lg flex-shrink-0 bg-stone-300 self-start"
              />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <h2 className="text-2xl font-bold break-words min-w-0">{listing.title}</h2>
                  <span className={`px-2.5 py-0.5 rounded text-sm font-semibold ${status.style}`}>{status.label}</span>
                </div>
                <p className="mt-1 text-stone-700">{listing.type} in {listing.address?.sectorOrPhase}, {listing.address?.city}</p>
                <p className="font-semibold">{formatCurrency(listing.monthlyRent)} per month</p>
                <p className="mt-1 text-stone-600">{status.note}</p>
                <RejectionReason listing={listing} />

                <div className="flex flex-wrap gap-x-6 gap-y-3 mt-4">
                  <Link to={`/my-listings/${listing._id}/edit`} className={LINK}>Edit</Link>
                  {listing.status === 'Approved' && <Link to={`/property/${listing._id}`} className={LINK}>View and share</Link>}
                  {(listing.status === 'Approved' || listing.status === 'Rented') && (
                    <button onClick={() => handleRented(listing)} disabled={busy} className={LINK}>
                      {listing.status === 'Rented' ? 'Make available' : 'Mark as rented'}
                    </button>
                  )}
                  <button onClick={() => setDeleting(listing)} disabled={busy} className="font-semibold text-brick-700 underline underline-offset-4">Delete</button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {deleting && (
        <ConfirmDialog title={`Delete "${deleting.title}"?`} confirmLabel="Delete listing" onConfirm={handleDelete} onCancel={() => setDeleting(null)}>
          This can't be undone.{deleting.status === 'Approved' && ' If the home is just taken for now, mark it as rented instead.'}
        </ConfirmDialog>
      )}
    </PageLayout>
  );
}

export default MyListings;
