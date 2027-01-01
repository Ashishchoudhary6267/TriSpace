const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');

// Allowed image types and the extension each one is saved with
const IMAGE_TYPES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/gif': '.gif',
  'image/webp': '.webp',
};

const UPLOADS_DIR = path.join(__dirname, '../uploads');
const CLOUD_FOLDER = 'trispace';

/**
 * Photos go to Cloudinary when CLOUDINARY_URL is set, and to the local
 * 'uploads' folder when it isn't. Most hosts wipe local files on every
 * restart, so the live site needs Cloudinary.
 * Format: cloudinary://API_KEY:API_SECRET@CLOUD_NAME
 */
const getCloud = () => {
  const value = process.env.CLOUDINARY_URL;
  if (!value) return null;
  const match = value.trim().match(/^cloudinary:\/\/([^:]+):([^@]+)@([\w-]+)$/);
  if (!match) throw new Error('CLOUDINARY_URL must look like cloudinary://API_KEY:API_SECRET@CLOUD_NAME');
  return { key: match[1], secret: match[2], name: match[3] };
};

const saveToCloud = async (cloud, file) => {
  const form = new FormData();
  form.append('file', new Blob([file.buffer], { type: file.mimetype }), 'photo');
  form.append('public_id', `${CLOUD_FOLDER}/${crypto.randomUUID()}`);
  // Store a web-sized copy instead of the full camera photo
  form.append('transformation', 'c_limit,h_1600,w_1600,q_auto');

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloud.name}/image/upload`, {
    method: 'POST',
    headers: { Authorization: `Basic ${Buffer.from(`${cloud.key}:${cloud.secret}`).toString('base64')}` },
    body: form,
    signal: AbortSignal.timeout(60_000),
  });
  const data = await response.json().catch(() => null);

  if (response.status === 400) {
    console.error('Cloudinary refused a photo:', data?.error?.message);
    const error = new Error("One of the photos couldn't be read. Try a different file.");
    error.status = 400;
    throw error;
  }
  if (!response.ok || !data?.secure_url) {
    throw new Error(`Cloudinary upload failed (${response.status}): ${data?.error?.message}`);
  }
  return data.secure_url;
};

const saveToDisk = async (file) => {
  const name = crypto.randomUUID() + IMAGE_TYPES[file.mimetype];
  await fs.mkdir(path.join(UPLOADS_DIR, 'properties'), { recursive: true });
  await fs.writeFile(path.join(UPLOADS_DIR, 'properties', name), file.buffer);
  return `/uploads/properties/${name}`;
};

const savePhotos = (files) => {
  const cloud = getCloud();
  return Promise.all(files.map((file) => (cloud ? saveToCloud(cloud, file) : saveToDisk(file))));
};

/**
 * True when a photo address came from our own upload endpoint
 */
const isUploadedPhoto = (url) => {
  if (typeof url !== 'string') return false;
  const cloud = getCloud();
  if (!cloud) return /^\/uploads\/properties\/[\w.-]+$/.test(url);
  const prefix = `https://res.cloudinary.com/${cloud.name}/image/upload/`;
  return url.startsWith(prefix) && /^v\d+\/trispace\/[\w-]+\.\w+$/.test(url.slice(prefix.length));
};

module.exports = { IMAGE_TYPES, UPLOADS_DIR, getCloud, savePhotos, isUploadedPhoto };
