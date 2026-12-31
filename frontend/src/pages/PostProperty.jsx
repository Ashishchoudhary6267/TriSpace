import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import PropertyForm from '../components/PropertyForm';
import { addProperty } from '../api/properties';

function PostProperty() {
  const navigate = useNavigate();

  const handleSubmit = async (data) => {
    await addProperty(data);
    alert("✅ Property posted successfully! It's now pending admin review.");
    navigate('/my-listings');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Post Your Property</h1>
          <p className="text-gray-600">List your property on TriSpace and reach thousands of tenants</p>
        </div>
        <PropertyForm
          onSubmit={handleSubmit}
          submitLabel="Post Property 🚀"
          note='Your property will be listed as "Pending" and will go live after admin approval.'
        />
      </div>
    </div>
  );
}

export default PostProperty;
