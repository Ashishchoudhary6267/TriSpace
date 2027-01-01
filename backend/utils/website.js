const express = require('express');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Property = require('../models/Property');
const { PROPERTY_STATUS } = require('../config/constants');

const DIST = path.join(__dirname, '../../frontend/dist');

const SITE = {
  title: 'TriSpace – Rooms, flats and PGs in Tricity',
  description: 'Homes to rent in Chandigarh, Mohali and Panchkula.',
  image: '/my-property.jpg',
};

const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const describeProperty = (property) => {
  const { type, bhk, address, monthlyRent } = property;
  const layout = bhk && (bhk === 'Studio' ? 'Studio' : `${bhk === '4' ? '4+' : bhk} BHK`);
  const image = property.images?.[0] || property.image || SITE.image;
  return {
    title: `${property.title} | TriSpace`,
    description: `₹${monthlyRent.toLocaleString('en-IN')} per month. ${[type, layout].filter(Boolean).join(', ')} in ${address.sectorOrPhase}, ${address.city}.`,
    // WhatsApp skips large preview images, so ask Cloudinary for a small one
    image: image.replace(
      /^(https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/)/,
      '$1c_fill,h_630,w_1200,q_auto,f_jpg/'
    ),
  };
};

/**
 * Serve the built frontend from the same address as the API.
 * Link previews (WhatsApp, Facebook...) don't run JavaScript, so each page's
 * title and photo are written into the HTML here.
 */
const createWebsite = () => {
  const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  const router = express.Router();

  const sendPage = (req, res, meta = SITE, status = 200) => {
    const origin = `${req.protocol}://${req.get('host')}`;
    const tags = {
      'og:site_name': 'TriSpace',
      'og:type': 'website',
      'og:title': meta.title,
      'og:description': meta.description,
      'og:image': new URL(meta.image, origin).href,
      'og:url': origin + req.path,
    };
    const head = [
      `<title>${escapeHtml(meta.title)}</title>`,
      `<meta name="description" content="${escapeHtml(meta.description)}" />`,
      ...Object.entries(tags).map(([name, value]) => `<meta property="${name}" content="${escapeHtml(value)}" />`),
      '<meta name="twitter:card" content="summary_large_image" />',
    ].join('\n    ');

    // no-cache: browsers must check for a new version after each deploy
    res.status(status).set('Cache-Control', 'no-cache').type('html')
      .send(template.replace(/<title>.*?<\/title>/s, () => head));
  };

  // Built files have a hash in their name, so they can be cached for good
  router.use('/assets', express.static(path.join(DIST, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }));
  router.use(express.static(DIST, { index: false, maxAge: '1d' }));

  router.get('/property/:id', async (req, res) => {
    const property = mongoose.isValidObjectId(req.params.id) &&
      await Property.findOne({ _id: req.params.id, status: PROPERTY_STATUS.APPROVED });
    if (!property) return sendPage(req, res, SITE, 404);
    sendPage(req, res, describeProperty(property));
  });

  // Every other address is handled by React Router in the browser
  router.get('/{*path}', (req, res) => sendPage(req, res));

  return router;
};

module.exports = createWebsite;
