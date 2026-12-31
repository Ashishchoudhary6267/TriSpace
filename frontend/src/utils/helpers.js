import { TENANT_OPTIONS } from './constants';

/**
 * Format currency to INR
 */
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
  }).format(amount);
};

/**
 * Format date to readable format
 */
export const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-IN', options);
};

/**
 * Truncate text to specified length
 */
export const truncateText = (text, maxLength) => {
  if (!text) return '';
  return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
};

/**
 * Validate email format
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Get initials from name
 */
export const getInitials = (name) => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

/**
 * Electricity, tenant and curfew details as [label, value] pairs.
 * Empty until the owner has answered, so we never show a guess.
 */
export const getRentalTerms = ({ termsConfirmed, electricity, rules }) => {
  if (!termsConfirmed) return [];
  const separate = electricity.perUnitRate
    ? `₹${electricity.perUnitRate} per unit`
    : 'Charged separately';
  return [
    ['Electricity', electricity.isIncluded ? 'Included in rent' : separate],
    ['Open to', TENANT_OPTIONS[rules.genderAllowed] || rules.genderAllowed],
    ['Curfew', rules.hasCurfew ? 'Yes' : 'No'],
  ];
};

/**
 * Short rent for tight spaces, such as ₹18k or ₹1.2L
 */
export const formatShortRent = (amount) =>
  amount >= 100000
    ? `₹${Number((amount / 100000).toFixed(1))}L`
    : `₹${Number((amount / 1000).toFixed(1))}k`;

/**
 * Text for a home's layout, such as "2 BHK"
 */
export const getBhkLabel = (bhk) => {
  if (!bhk || bhk === 'Studio') return bhk;
  return `${bhk === '4' ? '4+' : bhk} BHK`;
};
