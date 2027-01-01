import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import RejectionReason from '../components/RejectionReason';
import PropertyForm from '../components/PropertyForm';
import { getMyProperties, updateProperty } from '../api/properties';
import { useToast } from '../hooks/useToast';
import { LINK } from '../utils/styles';

function EditProperty() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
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
    toast.success('Changes saved. An admin will review them before the listing goes live.');
    navigate('/my-listings');
  };

  return (
    <PageLayout width="medium">
      <Link to="/my-listings" className={LINK}>My listings</Link>
      <h1 className="mt-4 mb-10 text-4xl sm:text-5xl font-bold">Edit listing</h1>
      {error && <p role="alert" className="font-semibold text-brick-700">{error}</p>}
      {!error && !property && <p className="text-stone-600">Loading listing...</p>}
      {property && (
        <>
          <RejectionReason listing={property} />
          <PropertyForm
            property={property}
            onSubmit={handleSubmit}
            submitLabel="Save changes"
            note="Saving sends this listing back to an admin. Tenants won't see it until it's approved again."
          />
        </>
      )}
    </PageLayout>
  );
}

export default EditProperty;
