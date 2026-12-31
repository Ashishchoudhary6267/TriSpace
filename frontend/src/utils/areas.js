/**
 * Chandigarh's sectors, laid out as on the city plan with the north-east side
 * (Sukhna Lake and the hills) at the top. A schematic, not to scale.
 * There is no Sector 13. null leaves a gap.
 */
export const CHANDIGARH_GRID = [
  [null, 1, 2, 3, 4, 5, 6, null, null],
  [null, 12, 11, 10, 9, 8, 7, 26, null],
  [null, 14, 15, 16, 17, 18, 19, 27, 28],
  [null, 25, 24, 23, 22, 21, 20, 30, 29],
  [null, 38, 37, 36, 35, 34, 33, 32, 31],
  [39, 40, 41, 42, 43, 44, 45, 46, 47],
  [56, 55, 54, 53, 52, 51, 50, 49, 48],
];

// Places people know, to help visitors get their bearings
export const CHANDIGARH_LANDMARKS = {
  1: 'Capitol Complex',
  12: 'PGIMER hospital',
  14: 'Panjab University',
  16: 'Rose Garden',
  17: 'City Centre plaza',
  32: 'GMCH hospital',
  43: 'ISBT bus terminal',
};

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

// Listed in number order. Any other area with a home is added after these.
const NUMBERED_AREAS = {
  Mohali: ['1', '2', '3A', '3B1', '3B2', '4', '5', '6', '7', '8', '9', '10', '11'].map((n) => `Phase ${n}`),
  Panchkula: range(1, 21).map((n) => `Sector ${n}`),
};

/**
 * Turn what an owner typed ("sec-22 C", "Phase 3b2", "22") into one area name,
 * so the same place is always counted together
 */
export const getAreaName = ({ sectorOrPhase = '', city } = {}) => {
  const text = sectorOrPhase.trim().replace(/\s+/g, ' ');

  const sector = text.match(/\bsec(?:tor)?\b[\s.-]*(\d+)/i) || text.match(/\bsec(?:tor)?(\d+)/i);
  if (sector) return `Sector ${Number(sector[1])}`;

  const phase = text.match(/\bph(?:ase)?\b[\s.-]*(\d+(?:[ab]\d?)?)/i) || text.match(/\bph(?:ase)?(\d+(?:[ab]\d?)?)/i);
  if (phase) return `Phase ${phase[1].toUpperCase()}`;

  // Just a number: Mohali counts in phases up to 11, the other cities in sectors
  if (/^\d+$/.test(text)) {
    return city === 'Mohali' && Number(text) <= 11 ? `Phase ${Number(text)}` : `Sector ${Number(text)}`;
  }
  return text.charAt(0).toUpperCase() + text.slice(1);
};

/**
 * Average rent of a list of homes, rounded to the nearest ₹100
 */
export const getAverageRent = (homes) =>
  Math.round(homes.reduce((sum, home) => sum + home.monthlyRent, 0) / homes.length / 100) * 100;

/**
 * Group one city's homes by area: Map of area name -> homes
 */
export const groupByArea = (properties, city) => {
  const areas = new Map();
  for (const property of properties) {
    if (property.address?.city !== city) continue;
    const name = getAreaName(property.address);
    areas.set(name, [...(areas.get(name) || []), property]);
  }
  return areas;
};

/**
 * Every tile to show for a city without a drawn plan
 */
export const getNumberedAreas = (city, areas) => {
  const known = NUMBERED_AREAS[city] || [];
  const others = [...areas.keys()].filter((name) => !known.includes(name));
  return [...known, ...others.sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))];
};
