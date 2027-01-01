import { CHANDIGARH_GRID, getNumberedAreas } from './areas';

const GAP = 0.18;

// Where each city sits in the 3D model. Rough positions, not to scale.
const PLACES = {
  Chandigarh: { x: 0, z: -3, columns: 9, width: 1, depth: 1 },
  Mohali: { x: -3.2, z: 4.4, columns: 5, width: 1.5, depth: 1.1 },
  Panchkula: { x: 10.2, z: 0.6, columns: 5, width: 1.5, depth: 1.1 },
};

/**
 * Place every area of a city on the ground: [{ name, label, x, z, width, depth, homes }]
 */
export const layoutCity = (city, areas) => {
  const { x, z, columns, width, depth } = PLACES[city];
  let cells;

  if (city === 'Chandigarh') {
    cells = CHANDIGARH_GRID.flat().map((number) => number && { name: `Sector ${number}`, label: String(number) });
    const planned = new Set(cells.filter(Boolean).map((cell) => cell.name));
    // Places outside the sector plan, such as Manimajra, get a row of their own
    cells.push(...[...areas.keys()].filter((name) => !planned.has(name)).map((name) => ({ name, label: name })));
  } else {
    cells = getNumberedAreas(city, areas).map((name) => ({ name, label: name }));
  }

  const rows = Math.ceil(cells.length / columns);
  return cells
    .map((cell, index) => cell && {
      ...cell,
      city,
      x: x + ((index % columns) - (columns - 1) / 2) * (width + GAP),
      z: z + (Math.floor(index / columns) - (rows - 1) / 2) * (depth + GAP),
      width,
      depth,
      homes: areas.get(cell.name) || [],
    })
    .filter(Boolean);
};
