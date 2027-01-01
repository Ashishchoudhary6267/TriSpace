import { useState, useEffect, useCallback } from 'react';
import PageLayout from '../components/PageLayout';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import RejectForm from '../components/RejectForm';
import { getImageUrl } from '../api/client';
import {
  getPendingProperties,
  getApprovedProperties,
  approveProperty,
  rejectProperty,
  deleteProperty,
} from '../api/properties';
import { useToast } from '../hooks/useToast';
import { formatCurrency, getBhkLabel, getRentalTerms } from '../utils/helpers';
import { OUTLINE, PRIMARY } from '../utils/styles';

// Photos open full size in a new tab
function Photos({ property }) {
  const images = property.images?.length > 0 ? property.images : [property.image].filter(Boolean);
  if (images.length === 0) return <p className="font-semibold text-brick-700">No photos</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {images.map((img, index) => (
        <a key={img} href={getImageUrl(img)} target="_blank" rel="noopener noreferrer">
          <img src={getImageUrl(img)} alt={`${property.title}, photo ${index + 1}`} className="w-36 aspect-[4/3] object-cover rounded-2xl bg-stone-300" />
        </a>
      ))}
    </div>
  );
}

function Listing({ property, children }) {
  const facts = [
    ['Rent', `${formatCurrency(property.monthlyRent)} per month`],
    ['Location', [property.address?.sectorOrPhase, property.address?.city].filter(Boolean).join(', ')],
    ['Home', [property.type, getBhkLabel(property.bhk), property.size && `${property.size} sq ft`].filter(Boolean).join(', ')],
    ...getRentalTerms(property),
    ['Owner', property.owner ? [property.owner.name, property.owner.phone, property.owner.email].filter(Boolean).join(', ') : 'Account deleted'],
    ['Amenities', property.amenities?.join(', ')],
  ].filter(([, value]) => value);

  return (
    <li className="py-8">
      <h2 className="mb-4 text-2xl font-bold break-words">{property.title}</h2>
      <Photos property={property} />
      <dl className="mt-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-3">
        {facts.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-sm text-stone-600">{label}</dt>
            <dd className="font-semibold break-words">{value}</dd>
          </div>
        ))}
      </dl>
      {property.description && <p className="mt-4 max-w-prose whitespace-pre-line break-words">{property.description}</p>}
      {children}
    </li>
  );
}

function AdminDashboard() {
  const toast = useToast();
  const [pendingList, setPendingList] = useState([]);
  const [approvedList, setApprovedList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rejectingId, setRejectingId] = useState(null);
  const [deleting, setDeleting] = useState(null); // The listing being confirmed
  const [activeTab, setActiveTab] = useState('pending');

  // Load both pending and approved properties
  const fetchData = useCallback(async () => {
    try {
      const [pending, approved] = await Promise.all([getPendingProperties(), getApprovedProperties()]);
      setPendingList(pending);
      setApprovedList(approved);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Run an admin action, then refresh both lists
  const runAction = async (action, successMessage) => {
    try {
      await action();
      toast.success(successMessage);
      await fetchData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleApprove = (id) => runAction(() => approveProperty(id), 'Approved. The listing is now live.');

  const handleReject = async (id, reason) => {
    await runAction(() => rejectProperty(id, reason), 'Rejected. The owner can see your reason.');
    setRejectingId(null);
  };

  const handleDelete = () => {
    const { _id } = deleting;
    setDeleting(null);
    runAction(() => deleteProperty(_id), 'The listing was removed');
  };

  const tabs = [['pending', 'To review', pendingList.length], ['approved', 'Live', approvedList.length]];

  return (
    <PageLayout>
      <h1 className="text-4xl sm:text-5xl font-bold">Review listings</h1>

      <div role="group" aria-label="Show" className="flex gap-7 mt-8 border-b border-stone-300">
        {tabs.map(([key, label, count]) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            aria-pressed={activeTab === key}
            className={`-mb-px pb-2.5 text-lg font-semibold border-b-2 transition-colors ${activeTab === key ? 'border-stone-900' : 'border-transparent text-stone-600 hover:text-stone-900'}`}
          >
            {label} ({count})
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mt-6 font-semibold text-brick-700">{error}</p>}
      {loading && <p className="mt-6 text-stone-600">Loading listings...</p>}

      {!loading && !error && activeTab === 'pending' && (pendingList.length === 0 ? (
        <div className="mt-10"><EmptyState title="Nothing to review">New and edited listings will appear here.</EmptyState></div>
      ) : (
        <ul className="divide-y divide-stone-300">
          {pendingList.map((property) => (
            <Listing key={property._id} property={property}>
              {rejectingId === property._id ? (
                <RejectForm onReject={(reason) => handleReject(property._id, reason)} onCancel={() => setRejectingId(null)} />
              ) : (
                <div className="flex gap-3 mt-5">
                  <button onClick={() => handleApprove(property._id)} className={PRIMARY}>Approve</button>
                  <button onClick={() => setRejectingId(property._id)} className={OUTLINE}>Reject</button>
                </div>
              )}
            </Listing>
          ))}
        </ul>
      ))}

      {!loading && !error && activeTab === 'approved' && (approvedList.length === 0 ? (
        <div className="mt-10"><EmptyState title="No live listings">Listings appear here once you approve them.</EmptyState></div>
      ) : (
        <ul className="divide-y divide-stone-300">
          {approvedList.map((property) => (
            <Listing key={property._id} property={property}>
              <button onClick={() => setDeleting(property)} className="mt-5 font-semibold text-brick-700 underline underline-offset-4">Delete</button>
            </Listing>
          ))}
        </ul>
      ))}

      {deleting && (
        <ConfirmDialog title={`Delete "${deleting.title}"?`} confirmLabel="Delete listing" onConfirm={handleDelete} onCancel={() => setDeleting(null)}>
          This permanently removes the owner's listing and can't be undone.
        </ConfirmDialog>
      )}
    </PageLayout>
  );
}

export default AdminDashboard;
