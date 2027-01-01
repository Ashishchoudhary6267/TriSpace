import { useNavigate } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import PropertyForm from '../components/PropertyForm';
import { addProperty } from '../api/properties';
import { useToast } from '../hooks/useToast';

function PostProperty() {
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (data) => {
    await addProperty(data);
    toast.success('Property posted. An admin will review it before it goes live.');
    navigate('/my-listings');
  };

  return (
    <PageLayout width="medium">
      <h1 className="text-4xl sm:text-5xl font-bold">Post your property</h1>
      <p className="mt-3 mb-10 text-lg text-stone-700 max-w-xl">Tenants across Chandigarh, Mohali and Panchkula can contact you directly.</p>
      <PropertyForm onSubmit={handleSubmit} submitLabel="Post property" note="An admin reviews every listing before it goes live." />
    </PageLayout>
  );
}

export default PostProperty;
