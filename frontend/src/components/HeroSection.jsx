import { useState } from 'react';
import { Link } from 'react-router-dom';
import SectorMap from './SectorMap';
import { getImageUrl } from '../api/client';
import { CHANDIGARH_LANDMARKS, getAverageRent, groupByArea } from '../utils/areas';
import { CITIES } from '../utils/constants';
import { formatCurrency } from '../utils/helpers';

const countHomes = (count) => `${count} ${count === 1 ? 'home' : 'homes'}`;

function AreaPanel({ city, area, homes, loading, error }) {
  const place = area || city;
  const landmark = city === 'Chandigarh' && area && CHANDIGARH_LANDMARKS[area.replace('Sector ', '')];
  const params = new URLSearchParams({ city, ...(area && { area }) });

  let body;
  if (loading) body = <p className="text-stone-600">Loading homes...</p>;
  else if (error) body = <p className="text-brick-700 font-medium">{error}</p>;
  else if (homes.length === 0) {
    body = (
      <p className="text-stone-600">
        No homes listed here right now.{' '}
        <Link to="/post-property" className="font-semibold text-brand-700 underline underline-offset-4">Have one to rent out?</Link>
      </p>
    );
  } else {
    body = (
      <>
        <p>
          <span className="font-display text-4xl font-bold tracking-tight">{formatCurrency(getAverageRent(homes))}</span>
          <span className="text-stone-600"> average monthly rent, {countHomes(homes.length)}</span>
        </p>
        <ul className="mt-4 divide-y divide-stone-300 border-y border-stone-300">
          {homes.slice(0, 3).map((home) => (
            <li key={home._id}>
              <Link to={`/property/${home._id}`} className="flex items-center gap-3 py-2.5 group">
                <img src={getImageUrl(home.image || home.images?.[0]) || '/my-property.jpg'} alt="" className="w-14 h-11 object-cover rounded bg-stone-300" />
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold truncate group-hover:underline underline-offset-4">{home.title}</span>
                  <span className="block text-sm text-stone-600 truncate">{home.type}, {home.address?.sectorOrPhase}</span>
                </span>
                <span className="font-semibold">{formatCurrency(home.monthlyRent)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link to={`/properties?${params}`} className="inline-block mt-4 px-4 py-2.5 rounded-lg bg-brand-600 text-white font-semibold hover:bg-brand-700 transition-colors">
          See {countHomes(homes.length)} in {place}
        </Link>
      </>
    );
  }

  return (
    <div aria-live="polite" className="border-t-4 border-stone-900 pt-4">
      <h2 className="text-xl font-bold mb-2">
        {place}
        {landmark && <span className="ml-2 font-sans text-base font-normal tracking-normal text-stone-600">{landmark}</span>}
      </h2>
      {body}
    </div>
  );
}

/**
 * The homepage opening: pick a city, tap a sector, see what it costs to rent there
 */
function HeroSection({ properties, loading, error }) {
  const [chosenCity, setChosenCity] = useState(null);
  const [area, setArea] = useState(null);

  // Until the visitor picks one, open on the city with the most homes
  const countIn = (city) => properties.filter((p) => p.address?.city === city).length;
  const cities = ['Chandigarh', ...CITIES.filter((c) => c !== 'Chandigarh')];
  const city = chosenCity || cities.reduce((best, c) => (countIn(c) > countIn(best) ? c : best));

  const areas = groupByArea(properties, city);
  const homes = area ? areas.get(area) || [] : [...areas.values()].flat();

  const selectCity = (next) => {
    setChosenCity(next);
    setArea(null);
  };

  const selectArea = (next) => {
    // Stay on this city if more homes load later
    setChosenCity(city);
    setArea(next === area ? null : next);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-12 grid lg:grid-cols-12 gap-x-12 gap-y-8 items-start">
      <div className="lg:col-span-5">
        <h1 className="text-5xl sm:text-6xl font-extrabold leading-[0.95]">Pick a sector. See the rent.</h1>
        <p className="mt-5 text-lg text-stone-700 max-w-md">
          Flats, rooms, PGs and houses across Chandigarh, Mohali and Panchkula, direct from their owners.
        </p>
      </div>

      <div className="lg:col-span-7 lg:row-span-2">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 mb-4">
          <div role="group" aria-label="City" className="flex gap-5">
            {cities.map((name) => (
              <button
                key={name}
                onClick={() => selectCity(name)}
                aria-pressed={name === city}
                className={`pb-1 font-semibold border-b-2 transition-colors ${name === city ? 'border-stone-900' : 'border-transparent text-stone-600 hover:text-stone-900'}`}
              >
                {name}
              </button>
            ))}
          </div>
          <p className="flex items-center gap-2 text-sm text-stone-600">
            <span aria-hidden="true" className="w-3.5 h-3.5 rounded-[2px] bg-brand-600" /> Homes available
          </p>
        </div>
        <SectorMap city={city} areas={areas} selected={area} onSelect={selectArea} />
        {city === 'Chandigarh' && (
          <p className="mt-3 text-sm text-stone-600">Sector plan with the hills at the top. Not to scale.</p>
        )}
      </div>

      <div className="lg:col-span-5">
        <AreaPanel city={city} area={area} homes={homes} loading={loading} error={error} />
      </div>
    </section>
  );
}

export default HeroSection;
