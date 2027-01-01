const mongoose = require('mongoose');
const Property = require('../models/Property');
const { PROPERTY_STATUS } = require('../config/constants');

const SITE_URL = (process.env.SITE_URL || 'https://tri-space-silk.vercel.app').replace(/\/$/, '');

const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const describe = (property, backendUrl) => {
  const { type, bhk, address, monthlyRent } = property;
  const layout = bhk && (bhk === 'Studio' ? 'Studio' : `${bhk === '4' ? '4+' : bhk} BHK`);
  const photo = property.images?.[0] || property.image;
  return {
    title: `${property.title} | TriSpace`,
    description: `₹${monthlyRent.toLocaleString('en-IN')} per month. ${[type, layout].filter(Boolean).join(', ')} in ${address.sectorOrPhase}, ${address.city}.`,
    // WhatsApp skips large preview images, so ask Cloudinary for a small one
    image: photo && new URL(photo, photo.startsWith('/uploads') ? backendUrl : SITE_URL).href.replace(
      /^(https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/)/,
      '$1c_fill,h_630,w_1200,q_auto,f_jpg/'
    ),
  };
};

/**
 * GET /preview/property/:id
 * WhatsApp, Facebook and similar apps don't run JavaScript, so they can't read
 * a property's title or photo from the website. frontend/vercel.json sends
 * them here instead. People always get the normal website.
 */
const propertyPreview = async (req, res) => {
  const { id } = req.params;
  const property = mongoose.isValidObjectId(id) &&
    await Property.findOne({ _id: id, status: PROPERTY_STATUS.APPROVED });

  const meta = {
    title: 'TriSpace – Rooms, flats and PGs in Tricity',
    description: 'Homes to rent in Chandigarh, Mohali and Panchkula.',
    ...(property && describe(property, `${req.protocol}://${req.get('host')}`)),
  };
  const url = property ? `${SITE_URL}/property/${id}` : SITE_URL;
  const tags = {
    'og:site_name': 'TriSpace',
    'og:type': 'website',
    'og:title': meta.title,
    'og:description': meta.description,
    'og:image': meta.image || `${SITE_URL}/my-property.jpg`,
    'og:url': url,
  };

  res.status(property ? 200 : 404).set('Cache-Control', 'no-store').type('html').send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>${escapeHtml(meta.title)}</title>
    <meta name="description" content="${escapeHtml(meta.description)}" />
    ${Object.entries(tags).map(([name, value]) => `<meta property="${name}" content="${escapeHtml(value)}" />`).join('\n    ')}
    <meta name="twitter:card" content="summary_large_image" />
  </head>
  <body><a href="${escapeHtml(url)}">${escapeHtml(meta.title)}</a></body>
</html>`);
};

module.exports = propertyPreview;
