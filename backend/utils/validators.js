const PROPERTY_TYPES = ['Flat', 'PG', 'Room', 'House'];
const BHK_OPTIONS = ['1', '2', '3', '4', 'Studio'];
const TENANT_OPTIONS = ['Anyone', 'Women', 'Men', 'Families'];
const MAX_IMAGES = 5;

const isText = (value) => typeof value === 'string' && value.trim() !== '';

const isValidEmail = (email) =>
  typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

const isValidPassword = (password) =>
  typeof password === 'string' && password.length >= 6;

/**
 * Convert an Indian mobile number to +91XXXXXXXXXX.
 * Returns null when the number is not valid.
 */
const normalizePhone = (phone) => {
  const digits = String(phone ?? '').replace(/\D/g, '');
  const match = digits.match(/^(?:91|0)?([6-9]\d{9})$/);
  return match ? `+91${match[1]}` : null;
};

const validateRegister = ({ name, email, password, phone }) => {
  const errors = [];
  if (!isText(name)) errors.push('Name is required');
  if (!isValidEmail(email)) errors.push('Valid email is required');
  if (!isValidPassword(password)) errors.push('Password must be at least 6 characters');
  if (phone && !normalizePhone(phone)) errors.push('Enter a valid 10-digit mobile number');
  return errors;
};

// 'currentImages' are the photos a listing already has when it is being edited
const validateProperty = (data, currentImages = []) => {
  const errors = [];
  if (!isText(data.title)) errors.push('Property title is required');
  if (!PROPERTY_TYPES.includes(data.type)) errors.push('Valid property type is required');
  if (!(Number(data.monthlyRent) > 0)) errors.push('Valid monthly rent is required');
  if (!isText(data.address?.sectorOrPhase) || !isText(data.address?.city)) {
    errors.push('Sector and city are required');
  }
  if (data.bhk && !BHK_OPTIONS.includes(data.bhk)) errors.push('Valid BHK is required');
  if (data.size && !(Number(data.size) > 0)) errors.push('Size must be a positive number');

  const { electricity, rules } = data;
  if (typeof electricity?.isIncluded !== 'boolean') {
    errors.push('Say whether electricity is included in the rent');
  } else if (!electricity.isIncluded && electricity.perUnitRate && !(Number(electricity.perUnitRate) > 0)) {
    errors.push('Electricity rate must be a positive number');
  }
  if (typeof rules?.hasCurfew !== 'boolean') errors.push('Say whether there is a curfew');
  if (!TENANT_OPTIONS.includes(rules?.genderAllowed)) errors.push('Say who can rent this home');

  // Only accept files from our own upload endpoint, or photos already on the listing
  const images = data.images;
  const imagesOk =
    Array.isArray(images) &&
    images.length >= 1 &&
    images.length <= MAX_IMAGES &&
    images.every((i) => currentImages.includes(i) ||
      (typeof i === 'string' && /^\/uploads\/properties\/[\w.-]+$/.test(i)));
  if (!imagesOk) errors.push(`Upload between 1 and ${MAX_IMAGES} images`);

  return errors;
};

module.exports = {
  PROPERTY_TYPES,
  BHK_OPTIONS,
  TENANT_OPTIONS,
  MAX_IMAGES,
  isValidEmail,
  isValidPassword,
  normalizePhone,
  validateRegister,
  validateProperty,
};
