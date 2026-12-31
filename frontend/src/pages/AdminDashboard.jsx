import { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import RejectForm from '../components/RejectForm';
import { getImageUrl } from '../api/client';
import { getRentalTerms } from '../utils/helpers';
import {
  getPendingProperties,
  getApprovedProperties,
  approveProperty,
  rejectProperty,
  deleteProperty,
} from '../api/properties';

// Photos open full size in a new tab
function PropertyPhotos({ property }) {
  const images = property.images?.length > 0 ? property.images : [property.image].filter(Boolean);
  if (images.length === 0) return <p className="text-sm text-red-600 mb-4">No photos</p>;
  return (
    <div className="flex flex-wrap gap-2 mb-4">
      {images.map((img, idx) => (
        <a key={idx} href={getImageUrl(img)} target="_blank" rel="noopener noreferrer">
          <img src={getImageUrl(img)} alt={`${property.title} - ${idx + 1}`} className="w-32 h-24 object-cover rounded-lg border border-stone-200" />
        </a>
      ))}
    </div>
  );
}

function AdminDashboard() {
  const [pendingList, setPendingList] = useState([]);
  const [approvedList, setApprovedList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rejectingId, setRejectingId] = useState(null);
  const [activeTab, setActiveTab] = useState('pending');

  // Load both pending and approved properties
  const fetchData = useCallback(async () => {
    try {
      const [pending, approved] = await Promise.all([
        getPendingProperties(),
        getApprovedProperties()
      ]);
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
  const runAction = async (action, id, successMessage) => {
    try {
      await action(id);
      alert(successMessage);
      fetchData();
    } catch (err) {
      alert("❌ " + err.message);
    }
  };

  const handleApprove = (id) => runAction(approveProperty, id, "✅ Property Approved and Live!");

  const handleReject = async (id, reason) => {
    await runAction((propertyId) => rejectProperty(propertyId, reason), id, "Property Rejected! The owner can see your reason.");
    setRejectingId(null);
  };

  const handleDeleteApproved = (id) => {
    if (!window.confirm("Are you sure you want to delete this approved property? This action cannot be undone.")) return;
    runAction(deleteProperty, id, "🗑️ Property Deleted!");
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-stone-900 mb-2">Admin Control Center 🔐</h1>
          <p className="text-stone-600">Review and approve pending property listings</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-6 rounded-2xl border border-stone-200">
            <div className="text-3xl font-bold text-brand-600 mb-2">{pendingList.length}</div>
            <p className="text-stone-600">Pending Approvals</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-stone-200">
            <div className="text-3xl font-bold text-green-600 mb-2">{approvedList.length}</div>
            <p className="text-stone-600">Live Listings</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-stone-200">
            <div className="text-3xl font-bold text-purple-600 mb-2">{pendingList.length + approvedList.length}</div>
            <p className="text-stone-600">Total Properties</p>
          </div>
        </div>

        {error && <p className="mb-8 text-red-600 font-semibold">❌ {error}</p>}

        {/* Tabs */}
        <div className="mb-8 flex gap-4">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-6 py-3 font-bold rounded-lg transition ${
              activeTab === 'pending'
                ? 'bg-brand-600 text-white'
                : 'bg-white text-stone-900 border border-stone-200 hover:bg-stone-50'
            }`}
          >
            📋 Pending ({pendingList.length})
          </button>
          <button
            onClick={() => setActiveTab('approved')}
            className={`px-6 py-3 font-bold rounded-lg transition ${
              activeTab === 'approved'
                ? 'bg-green-600 text-white'
                : 'bg-white text-stone-900 border border-stone-200 hover:bg-stone-50'
            }`}
          >
            ✅ Live Listings ({approvedList.length})
          </button>
        </div>

        {/* Pending Properties */}
        {activeTab === 'pending' && (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
          <div className="p-6 border-b border-stone-200">
            <h2 className="text-2xl font-bold text-stone-900">Pending Listings for Review</h2>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="p-12 text-center">
              <p className="text-stone-600 text-lg">Loading pending properties...</p>
            </div>
          )}

          {/* No Pending Properties */}
          {!loading && pendingList.length === 0 && (
            <div className="p-12 text-center">
              <p className="text-4xl mb-4">✅</p>
              <p className="text-stone-600 text-lg font-semibold">No pending requests!</p>
              <p className="text-stone-500">All properties have been reviewed.</p>
            </div>
          )}

          {/* Pending Properties List */}
          {!loading && pendingList.length > 0 && (
            <div className="divide-y divide-stone-200">
              {pendingList.map((prop) => (
                <div key={prop._id} className="p-6 hover:bg-stone-50 transition flex flex-col sm:flex-row justify-between items-start gap-6">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-stone-900 mb-2">{prop.title || "Unnamed Property"}</h3>
                    <PropertyPhotos property={prop} />
                    
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-stone-600">Location</p>
                        <p className="font-semibold text-stone-900">
                          📍 {prop.address?.sectorOrPhase || "Unknown"}, {prop.address?.city || "Unknown"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-stone-600">Monthly Rent</p>
                        <p className="font-semibold text-green-600 text-lg">
                          ₹{prop.monthlyRent?.toLocaleString('en-IN') || "N/A"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-stone-600">Type</p>
                        <p className="font-semibold text-stone-900">{prop.type || "FLAT"}</p>
                      </div>
                      <div>
                        <p className="text-sm text-stone-600">Posted by</p>
                        <p className="font-semibold text-stone-900">{prop.owner?.name || "Unknown"}</p>
                      </div>
                    </div>

                    {getRentalTerms(prop).length > 0 && (
                      <p className="text-stone-700 text-sm mb-4">
                        {getRentalTerms(prop).map(([label, value]) => `${label}: ${value}`).join(' · ')}
                      </p>
                    )}

                    {prop.description && (
                      <p className="text-stone-600 text-sm mb-4">{prop.description}</p>
                    )}
                  </div>

                  {/* Action Buttons */}
                  {rejectingId === prop._id ? (
                    <RejectForm
                      onReject={(reason) => handleReject(prop._id, reason)}
                      onCancel={() => setRejectingId(null)}
                    />
                  ) : (
                  <div className="flex gap-3 flex-shrink-0">
                    <button
                      onClick={() => handleApprove(prop._id)}
                      className="px-6 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition transform active:scale-95"
                    >
                      ✅ Approve
                    </button>
                    <button
                      onClick={() => setRejectingId(prop._id)}
                      className="px-6 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition transform active:scale-95"
                    >
                      ❌ Reject
                    </button>
                  </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        )}

        {/* Approved Properties */}
        {activeTab === 'approved' && (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
          <div className="p-6 border-b border-stone-200">
            <h2 className="text-2xl font-bold text-stone-900">Live Listings (Approved)</h2>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="p-12 text-center">
              <p className="text-stone-600 text-lg">Loading approved properties...</p>
            </div>
          )}

          {/* No Approved Properties */}
          {!loading && approvedList.length === 0 && (
            <div className="p-12 text-center">
              <p className="text-4xl mb-4">🏠</p>
              <p className="text-stone-600 text-lg font-semibold">No approved listings yet!</p>
              <p className="text-stone-500">Properties will appear here after approval.</p>
            </div>
          )}

          {/* Approved Properties List */}
          {!loading && approvedList.length > 0 && (
            <div className="divide-y divide-stone-200">
              {approvedList.map((prop) => (
                <div key={prop._id} className="p-6 hover:bg-stone-50 transition flex flex-col sm:flex-row justify-between items-start gap-6">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-stone-900 mb-2">{prop.title || "Unnamed Property"}</h3>
                    <PropertyPhotos property={prop} />
                    
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-stone-600">Location</p>
                        <p className="font-semibold text-stone-900">
                          📍 {prop.address?.sectorOrPhase || "Unknown"}, {prop.address?.city || "Unknown"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-stone-600">Monthly Rent</p>
                        <p className="font-semibold text-green-600 text-lg">
                          ₹{prop.monthlyRent?.toLocaleString('en-IN') || "N/A"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-stone-600">Type</p>
                        <p className="font-semibold text-stone-900">{prop.type || "FLAT"}</p>
                      </div>
                      <div>
                        <p className="text-sm text-stone-600">Posted by</p>
                        <p className="font-semibold text-stone-900">{prop.owner?.name || "Unknown"}</p>
                      </div>
                    </div>

                    {getRentalTerms(prop).length > 0 && (
                      <p className="text-stone-700 text-sm mb-4">
                        {getRentalTerms(prop).map(([label, value]) => `${label}: ${value}`).join(' · ')}
                      </p>
                    )}

                    {prop.description && (
                      <p className="text-stone-600 text-sm mb-4">{prop.description}</p>
                    )}
                  </div>

                  {/* Delete Button */}
                  <div className="flex gap-3 flex-shrink-0">
                    <button
                      onClick={() => handleDeleteApproved(prop._id)}
                      className="px-6 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition transform active:scale-95"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;