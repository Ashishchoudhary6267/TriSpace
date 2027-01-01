import { useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { getImageUrl } from '../api/client';
import { uploadPropertyImages } from '../api/properties';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { CITIES, PROPERTY_TYPES, TENANT_OPTIONS } from '../utils/constants';
import { FIELD, HINT, LABEL, PRIMARY } from '../utils/styles';

const MAX_IMAGES = 5;
const BHK_OPTIONS = [['1', '1 BHK'], ['2', '2 BHK'], ['3', '3 BHK'], ['4', '4+ BHK'], ['Studio', 'Studio']];

function Section({ title, hint, children }) {
  return (
    <section className="grid md:grid-cols-3 gap-x-10 gap-y-5 py-8 border-t border-stone-300">
      <div>
        <h2 className="text-2xl font-bold">{title}</h2>
        {hint && <p className={HINT}>{hint}</p>}
      </div>
      <div className="md:col-span-2 grid sm:grid-cols-2 gap-5">{children}</div>
    </section>
  );
}

function Photo({ src, number, onRemove }) {
  return (
    <div className="relative">
      <img src={src} alt={`Photo ${number}`} className="w-full aspect-[4/3] object-cover rounded-2xl bg-stone-300" />
      <button
        type="button"
        aria-label={`Remove photo ${number}`}
        onClick={onRemove}
        className="absolute top-1.5 right-1.5 w-8 h-8 rounded-full bg-white flex items-center justify-center hover:bg-stone-200 transition-colors"
      >
        <X aria-hidden="true" className="w-4 h-4" />
      </button>
    </div>
  );
}

/**
 * Form for posting a new property, or editing one when 'property' is given.
 * onSubmit receives the data to save and may throw to show an error.
 */
function PropertyForm({ property, onSubmit, submitLabel, note }) {
  const { user, token, login } = useAuth();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  // Photos already on the listing, and new ones to upload: { file, preview }
  const [savedImages, setSavedImages] = useState(
    property?.images?.length ? property.images : [property?.image].filter(Boolean)
  );
  const [newImages, setNewImages] = useState([]);
  const imageCount = savedImages.length + newImages.length;

  // Leave these questions blank until the owner has really answered them
  const terms = property?.termsConfirmed ? property : null;

  const [formData, setFormData] = useState({
    title: property?.title || '',
    type: property?.type || 'Flat',
    sectorOrPhase: property?.address?.sectorOrPhase || '',
    city: property?.address?.city || 'Mohali',
    monthlyRent: property?.monthlyRent || '',
    bhk: property ? property.bhk || '' : '1',
    size: property?.size || '',
    electricity: terms ? (terms.electricity.isIncluded ? 'included' : 'separate') : '',
    perUnitRate: terms?.electricity.perUnitRate || '',
    curfew: terms ? (terms.rules.hasCurfew ? 'yes' : 'no') : '',
    tenants: terms?.rules.genderAllowed || '',
    description: property?.description || '',
    amenities: property?.amenities?.join(', ') || '',
    contactPhone: user.phone || ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const addImages = (e) => {
    const files = Array.from(e.target.files);
    e.target.value = ''; // Lets the same file be picked again after removing it
    const room = MAX_IMAGES - imageCount;
    if (files.length > room) toast.error('You can add a maximum of 5 photos. The extra ones were left out.');
    const added = files.slice(0, room).map((file) => ({ file, preview: URL.createObjectURL(file) }));
    setNewImages((prev) => [...prev, ...added]);
  };

  const removeNewImage = (image) => {
    URL.revokeObjectURL(image.preview);
    setNewImages((prev) => prev.filter((i) => i !== image));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (imageCount === 0) {
      toast.error('Add at least 1 photo.');
      return;
    }

    setLoading(true);

    try {
      let images = savedImages;
      if (newImages.length > 0) {
        const { imageUrls } = await uploadPropertyImages(newImages.map(({ file }) => file));
        images = [...savedImages, ...imageUrls];
        // Already uploaded, so trying again after an error won't upload twice
        setSavedImages(images);
        newImages.forEach(({ preview }) => URL.revokeObjectURL(preview));
        setNewImages([]);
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
        amenities: formData.amenities.split(',').map((a) => a.trim()).filter(Boolean),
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
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Everything a field needs apart from its type
  const field = (name) => ({ id: name, name, value: formData[name], onChange: handleChange, className: FIELD });

  return (
    <form onSubmit={handleSubmit}>
      <Section title="The home">
        <div className="sm:col-span-2">
          <label htmlFor="title" className={LABEL}>Title</label>
          <input {...field('title')} type="text" placeholder="e.g. 2 BHK flat near IT Park" required />
        </div>
        <div>
          <label htmlFor="type" className={LABEL}>Type</label>
          <select {...field('type')}>
            {PROPERTY_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="bhk" className={LABEL}>Layout</label>
          <select {...field('bhk')}>
            {!formData.bhk && <option value="">Not specified</option>}
            {BHK_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="monthlyRent" className={LABEL}>Monthly rent (₹)</label>
          <input {...field('monthlyRent')} type="number" min="1" placeholder="e.g. 15000" required />
        </div>
        <div>
          <label htmlFor="size" className={LABEL}>Size in sq ft (optional)</label>
          <input {...field('size')} type="number" min="1" placeholder="e.g. 800" />
        </div>
      </Section>

      <Section title="Location" hint="Your sector or phase puts the home on the map.">
        <div>
          <label htmlFor="city" className={LABEL}>City</label>
          <select {...field('city')}>
            {CITIES.map((city) => <option key={city} value={city}>{city}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="sectorOrPhase" className={LABEL}>Sector, phase or area</label>
          <input {...field('sectorOrPhase')} type="text" placeholder="e.g. Sector 22 or Phase 7" required />
        </div>
      </Section>

      <Section title="Rental terms">
        <div>
          <label htmlFor="electricity" className={LABEL}>Electricity</label>
          <select {...field('electricity')} required>
            <option value="" disabled>Select</option>
            <option value="included">Included in rent</option>
            <option value="separate">Charged separately</option>
          </select>
        </div>
        {formData.electricity === 'separate' && (
          <div>
            <label htmlFor="perUnitRate" className={LABEL}>Rate per unit in ₹ (optional)</label>
            <input {...field('perUnitRate')} type="number" min="0.01" step="any" placeholder="e.g. 8" />
          </div>
        )}
        <div>
          <label htmlFor="tenants" className={LABEL}>Who can rent?</label>
          <select {...field('tenants')} required>
            <option value="" disabled>Select</option>
            {Object.entries(TENANT_OPTIONS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="curfew" className={LABEL}>Is there a curfew?</label>
          <select {...field('curfew')} required>
            <option value="" disabled>Select</option>
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
        </div>
      </Section>

      <Section title="Photos" hint="1 to 5 photos, up to 5 MB each. The first one is the cover.">
        <div className="sm:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {savedImages.map((image, index) => (
            <Photo key={image} src={getImageUrl(image)} number={index + 1} onRemove={() => setSavedImages((prev) => prev.filter((i) => i !== image))} />
          ))}
          {newImages.map((image, index) => (
            <Photo key={image.preview} src={image.preview} number={savedImages.length + index + 1} onRemove={() => removeNewImage(image)} />
          ))}
          {imageCount < MAX_IMAGES && (
            <label className="aspect-[4/3] rounded-2xl border-2 border-dashed border-stone-400 flex flex-col items-center justify-center gap-1 font-semibold cursor-pointer hover:bg-stone-200/70 transition-colors focus-within:outline-3 focus-within:outline-brick-500">
              <ImagePlus aria-hidden="true" className="w-6 h-6" />
              Add photos
              <input type="file" multiple accept="image/jpeg,image/png,image/gif,image/webp" onChange={addImages} className="sr-only" />
            </label>
          )}
        </div>
      </Section>

      <Section title="Details">
        <div className="sm:col-span-2">
          <label htmlFor="description" className={LABEL}>Description (optional)</label>
          <textarea {...field('description')} maxLength={2000} rows={5} placeholder="What should tenants know about the home and the area?" className={`${FIELD} h-auto py-3`} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="amenities" className={LABEL}>Amenities (optional)</label>
          <input {...field('amenities')} type="text" placeholder="e.g. WiFi, AC, Parking" />
          <p className={HINT}>Separate them with commas.</p>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="contactPhone" className={LABEL}>Your mobile number</label>
          <input {...field('contactPhone')} type="tel" autoComplete="tel" placeholder="e.g. 98765 43210" required />
          <p className={HINT}>Shown to logged-in tenants so they can call or WhatsApp you.</p>
        </div>
      </Section>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-4 pt-8 border-t border-stone-300">
        <p className="text-stone-700 sm:max-w-md">{note}</p>
        <button type="submit" disabled={loading} className={`${PRIMARY} flex-shrink-0`}>{loading ? 'Saving...' : submitLabel}</button>
      </div>
    </form>
  );
}

export default PropertyForm;
