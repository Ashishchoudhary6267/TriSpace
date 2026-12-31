import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import RejectionReason from '../components/RejectionReason';
import PropertyForm from '../components/PropertyForm';
import { getMyProperties, updateProperty } from '../api/properties';

function EditProperty() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getMyProperties()
      .then((listings) => {
        const found = listings.find((p) => p._id === id);
        if (found) setProperty(found);
        else setError('This listing was not found in your account.');
      })
      .catch((err) => setError(err.message));
  }, [id]);

  const handleSubmit = async (data) => {
    await updateProperty(id, data);
    alert("✅ Changes saved! They're now pending admin review.");
    navigate('/my-listings');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link to="/my-listings" className="text-blue-600 font-semibold hover:underline">← My Listings</Link>
        <h1 className="text-4xl font-bold text-gray-900 mt-4 mb-8">Edit Listing</h1>

        {error && <p className="text-red-600 font-semibold">{error}</p>}
        {!error && !property && <p className="text-gray-600">Loading listing...</p>}
        {property && <div className="mb-6"><RejectionReason listing={property} /></div>}
        {property && (
          <PropertyForm
            property={property}
            onSubmit={handleSubmit}
            submitLabel="Save Changes"
            note="Saving sends this listing back to an admin. Tenants won't see it until it's approved again."
          />
        )}
      </div>
    </div>
  );
}

export default EditProperty;
