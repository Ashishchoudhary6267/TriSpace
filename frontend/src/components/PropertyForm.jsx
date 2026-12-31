import { useState } from 'react';
import { getImageUrl } from '../api/client';
import { uploadPropertyImages } from '../api/properties';
import { useAuth } from '../hooks/useAuth';
import { CITIES, PROPERTY_TYPES, TENANT_OPTIONS } from '../utils/constants';

const MAX_IMAGES = 5;

/**
 * Form for posting a new property, or editing one when 'property' is given.
 * onSubmit receives the data to save and may throw to show an error.
 */
function PropertyForm({ property, onSubmit, submitLabel, note }) {
  const { user, token, login } = useAuth();
  const [loading, setLoading] = useState(false);
  // Photos already on the listing, and new files to upload
  const [savedImages, setSavedImages] = useState(
    property?.images?.length ? property.images : [property?.image].filter(Boolean)
  );
  const [imageFiles, setImageFiles] = useState([]);

  // Leave these questions blank until the owner has really answered them
  const terms = property?.termsConfirmed ? property : null;

  const [formData, setFormData] = useState({
    electricity: terms ? (terms.electricity.isIncluded ? 'included' : 'separate') : '',
    perUnitRate: terms?.electricity.perUnitRate || '',
    curfew: terms ? (terms.rules.hasCurfew ? 'yes' : 'no') : '',
    tenants: terms?.rules.genderAllowed || '',
    title: property?.title || '',
    type: property?.type || 'Flat',
    sectorOrPhase: property?.address?.sectorOrPhase || '',
    city: property?.address?.city || 'Mohali',
    monthlyRent: property?.monthlyRent || '',
    bhk: property ? property.bhk || '' : '1',
    size: property?.size || '',
    description: property?.description || '',
    amenities: property?.amenities?.join(', ') || '',
    contactPhone: user.phone || ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (savedImages.length + imageFiles.length === 0) {
      alert("Please select at least 1 image (up to 5).");
      return;
    }

    setLoading(true);

    try {
      let images = savedImages;
      if (imageFiles.length > 0) {
        const { imageUrls } = await uploadPropertyImages(imageFiles);
        images = [...savedImages, ...imageUrls];
        // Already uploaded, so trying again after an error won't upload twice
        setSavedImages(images);
        setImageFiles([]);
      }

      await onSubmit({
        title: formData.title,
        type: formData.type,
        monthlyRent: Number(formData.monthlyRent),
        contactPhone: formData.contactPhone,
        address: {
          sectorOrPhase: formData.sectorOrPhase,
          city: formData.city
        },
        bhk: formData.bhk,
        size: formData.size ? Number(formData.size) : undefined,
        description: formData.description,
        amenities: formData.amenities.split(',').map(a => a.trim()).filter(Boolean),
        electricity: {
          isIncluded: formData.electricity === 'included',
          perUnitRate: formData.perUnitRate ? Number(formData.perUnitRate) : undefined
        },
        rules: {
          hasCurfew: formData.curfew === 'yes',
          genderAllowed: formData.tenants
        },
        images
      });

      // Remember the number so the form is pre-filled next time
      login({ ...user, phone: formData.contactPhone }, token);
    } catch (err) {
      alert("❌ " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg border border-stone-200 p-8">
      
      {/* Title Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-stone-900 mb-6">Property Details</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">Property Title *</label>
            <input 
              type="text" 
              name="title"
              placeholder="e.g. Luxury 2BHK Flat near IT Park"
              className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
              value={formData.title}
              onChange={handleChange}
              required 
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">Property Type *</label>
            <select 
              name="type"
              className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none bg-white"
              value={formData.type}
              onChange={handleChange}
            >
              {PROPERTY_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">BHK *</label>
            <select 
              name="bhk"
              className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none bg-white"
              value={formData.bhk}
              onChange={handleChange}
            >
              {!formData.bhk && <option value="">Not specified</option>}
              <option value="1">1 BHK</option>
              <option value="2">2 BHK</option>
              <option value="3">3 BHK</option>
              <option value="4">4+ BHK</option>
              <option value="Studio">Studio</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">Size (sq ft)</label>
            <input 
              type="number" 
              name="size"
              min="1"
              placeholder="e.g. 800"
              className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
              value={formData.size}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">Monthly Rent (₹) *</label>
            <input 
              type="number" 
              name="monthlyRent"
              min="1"
              placeholder="e.g. 15000"
              className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
              value={formData.monthlyRent}
              onChange={handleChange}
              required 
            />
          </div>
        </div>
      </div>

      {/* Location Section */}
      <div className="mb-8 pb-8 border-b border-stone-200">
        <h2 className="text-2xl font-bold text-stone-900 mb-6">Location</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">Sector / Phase / Area *</label>
            <input 
              type="text" 
              name="sectorOrPhase"
              placeholder="e.g. Sector 62"
              className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
              value={formData.sectorOrPhase}
              onChange={handleChange}
              required 
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-2">City *</label>
            <select 
              name="city"
              className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none bg-white"
              value={formData.city}
              onChange={handleChange}
            >
              {CITIES.map((city) => <option key={city} value={city}>{city}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Rental Terms Section */}
      <div className="mb-8 pb-8 border-b border-stone-200">
        <h2 className="text-2xl font-bold text-stone-900 mb-6">Rental Terms</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="electricity" className="block text-sm font-semibold text-stone-700 mb-2">Electricity *</label>
            <select id="electricity" name="electricity" className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none bg-white" value={formData.electricity} onChange={handleChange} required>
              <option value="" disabled>Select</option>
              <option value="included">Included in rent</option>
              <option value="separate">Charged separately</option>
            </select>
          </div>

          {formData.electricity === 'separate' && (
            <div>
              <label htmlFor="perUnitRate" className="block text-sm font-semibold text-stone-700 mb-2">Rate per unit (₹)</label>
              <input id="perUnitRate" type="number" name="perUnitRate" min="0.01" step="any" placeholder="e.g. 8" className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none bg-white" value={formData.perUnitRate} onChange={handleChange} />
            </div>
          )}

          <div>
            <label htmlFor="tenants" className="block text-sm font-semibold text-stone-700 mb-2">Who can rent? *</label>
            <select id="tenants" name="tenants" className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none bg-white" value={formData.tenants} onChange={handleChange} required>
              <option value="" disabled>Select</option>
              {Object.entries(TENANT_OPTIONS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="curfew" className="block text-sm font-semibold text-stone-700 mb-2">Is there a curfew? *</label>
            <select id="curfew" name="curfew" className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none bg-white" value={formData.curfew} onChange={handleChange} required>
              <option value="" disabled>Select</option>
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>
        </div>
      </div>

      {/* Description Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-stone-900 mb-6">Additional Information</h2>
        
        <div className="mb-6">
          <label className="block text-sm font-semibold text-stone-700 mb-2">Contact Mobile Number *</label>
          <input
            type="tel"
            name="contactPhone"
            placeholder="e.g. 98765 43210"
            className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
            value={formData.contactPhone}
            onChange={handleChange}
            required
          />
          <p className="mt-1 text-sm text-stone-500">Shown to logged-in tenants so they can call or WhatsApp you.</p>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold text-stone-700 mb-2">Description</label>
          <textarea 
            name="description"
            maxLength={2000}
            placeholder="Describe your property, amenities, rules, etc..."
            className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none h-32 resize-none"
            value={formData.description}
            onChange={handleChange}
          ></textarea>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold text-stone-700 mb-2">Property Images * (1 to 5, up to 5 MB each)</label>
          {savedImages.length > 0 && (
            <div className="flex flex-wrap gap-3 mb-3">
              {savedImages.map((img, index) => (
                <div key={img} className="relative">
                  <img src={getImageUrl(img)} alt={`Photo ${index + 1}`} className="w-28 h-20 object-cover rounded-lg border border-stone-200" />
                  <button
                    type="button"
                    aria-label={`Remove photo ${index + 1}`}
                    onClick={() => setSavedImages(prev => prev.filter((i) => i !== img))}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-white border border-stone-300 rounded-full text-red-600 font-bold leading-none"
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>
          )}
          <input 
            type="file" 
            multiple
            accept="image/jpeg,image/png,image/gif,image/webp"
            onChange={(e) => {
              const newFiles = Array.from(e.target.files);
              setImageFiles(prev => {
                const room = MAX_IMAGES - savedImages.length;
                const combined = [...prev, ...newFiles];
                if (combined.length > room) {
                  alert('You can only upload a maximum of 5 images. Extra images were ignored.');
                  return combined.slice(0, room);
                }
                return combined;
              });
              e.target.value = ''; // Reset input to allow selecting the same file again if removed
            }}
            className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none bg-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100"
          />
          {imageFiles.length > 0 && (
            <div className="mt-3 space-y-2">
              <p className="text-sm text-stone-500 font-medium">Selected {imageFiles.length} file(s) (Max 5):</p>
              <div className="flex flex-col gap-2">
                {imageFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between bg-stone-50 p-2 rounded border border-stone-200">
                    <span className="text-sm text-stone-700 truncate mr-2">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setImageFiles(prev => prev.filter((_, i) => i !== index));
                      }}
                      className="text-red-500 hover:text-red-700 font-bold text-lg leading-none px-2"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-stone-700 mb-2">Amenities (comma-separated)</label>
          <input 
            type="text" 
            name="amenities"
            placeholder="e.g. WiFi, AC, Parking, Gym, Security"
            className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
            value={formData.amenities}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* Info Box */}
      <div className="mb-8 p-4 bg-brand-50 border border-brand-200 rounded-xl">
        <p className="text-sm text-brand-800">
          <strong>ℹ️ Note:</strong> {note}
        </p>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full px-6 py-4 bg-brand-600 text-white font-bold rounded-xl hover:bg-brand-700 transition disabled:bg-stone-400 disabled:cursor-not-allowed text-lg"
      >
        {loading ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}

export default PropertyForm;
