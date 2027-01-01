import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import CityStage from './CityStage';
import PropertyPhoto from './PropertyPhoto';
import SectorMap from './SectorMap';
import { CHANDIGARH_LANDMARKS, getAverageRent, groupByArea } from '../utils/areas';
import { CITIES } from '../utils/constants';
import { formatCurrency } from '../utils/helpers';

const countHomes = (count) => `${count} ${count === 1 ? 'home' : 'homes'}`;

function AreaPanel({ city, area, homes, loading, error }) {
  const landmark = city === 'Chandigarh' && area && CHANDIGARH_LANDMARKS[area.replace('Sector ', '')];
  const params = new URLSearchParams({ city, ...(area && { area }) });

  let body;
  if (loading) body = <p className="text-white/75">Loading homes...</p>;
  else if (error) body = <p className="font-semibold text-lamp">{error}</p>;
  else if (homes.length === 0) {
    body = (
      <p className="text-white/75">
        No homes listed here right now.{' '}
        <Link to="/post-property" className="font-semibold text-white underline underline-offset-4">Have one to rent out?</Link>
      </p>
    );
  } else {
    body = (
      <>
        <p>
          <span className="font-display text-4xl font-bold tracking-tight">{formatCurrency(getAverageRent(homes))}</span>
          <span className="text-white/75"> average monthly rent</span>
        </p>
        <ul className="mt-4 space-y-1 -mx-3">
          {homes.slice(0, 3).map((home) => (
            <li key={home._id}>
              <Link to={`/property/${home._id}`} className="flex items-center gap-3 p-2 pr-3 rounded-2xl hover:bg-white/10 transition-colors">
                <PropertyPhoto small src={home.image || home.images?.[0]} className="w-16 h-12 rounded-xl flex-shrink-0" />
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold truncate">{home.title}</span>
                  <span className="block text-sm text-white/70 truncate">{home.type}, {home.address?.sectorOrPhase}</span>
                </span>
                <span className="font-semibold">{formatCurrency(home.monthlyRent)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link to={`/properties?${params}`} className="group mt-5 inline-flex items-center gap-2 px-5 py-3 rounded-full bg-lamp text-stone-900 font-semibold hover:bg-white transition-colors">
          See {countHomes(homes.length)} in {area || city}
          <ArrowRight aria-hidden="true" className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </>
    );
  }

  return (
    <div aria-live="polite" key={`${city}/${area}`} className="enter lg:mt-6">
      {area && (
        <h2 className="text-xl font-bold mb-2">
          {area}
          {landmark && <span className="ml-2 font-sans text-base font-normal tracking-normal text-white/75">{landmark}</span>}
        </h2>
      )}
      {body}
    </div>
  );
}

/**
 * The homepage opening: a 3D model of Tricity. Choosing a city flies there and
 * opens its sectors. Choosing it again closes them.
 */
function HeroSection({ properties, loading, error }) {
  const [city, setCity] = useState(null);
  const [area, setArea] = useState(null);
  const [isFlat, setIsFlat] = useState(false); // No 3D on this device
  const textRef = useRef(null);
  const stageRef = useRef(null);

  const areas = city ? groupByArea(properties, city) : new Map();
  const homes = area ? areas.get(area) || [] : [...areas.values()].flat();

  const selectCity = (next) => {
    setCity(next);
    setArea(null);
  };
  const selectArea = (next) => setArea(next === area ? null : next);

  // On wide screens the text covers the left of the model
  const getLeftInset = useCallback(() => {
    if (!window.matchMedia('(min-width: 64rem)').matches) return 0;
    return textRef.current.getBoundingClientRect().right - stageRef.current.getBoundingClientRect().left;
  }, []);

  return (
    <section ref={stageRef} className="dusk relative isolate overflow-hidden text-white lg:min-h-[min(calc(100svh-4rem),54rem)] flex flex-col">
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 lg:pt-14 lg:pointer-events-none">
        <div ref={textRef} className="lg:w-[27rem] lg:pointer-events-auto">
          {city ? (
            <h1 key={city} className="enter text-4xl sm:text-5xl font-extrabold leading-none">Homes to rent in {city}</h1>
          ) : (
            <>
              <h1 className="enter text-5xl sm:text-6xl xl:text-7xl font-extrabold leading-[0.95]">Find the lights that are on.</h1>
              <p className="enter mt-5 text-lg text-white/90 max-w-md [animation-delay:120ms]">
                Every glowing sector has a home to rent, direct from its owner. Pick a city to look inside.
              </p>
            </>
          )}

          <div role="group" aria-label="City" className={`mt-7 flex flex-wrap gap-2 ${city ? '' : 'lg:flex-col lg:items-start'}`}>
            {CITIES.map((name) => {
              const open = name === city;
              const count = properties.filter((p) => p.address?.city === name).length;
              return (
                <button
                  key={name}
                  onClick={() => selectCity(open ? null : name)}
                  aria-expanded={open}
                  className={`group inline-flex items-center gap-3 rounded-full font-semibold transition-colors ${city ? 'px-4 py-2' : 'px-4 py-2.5 lg:pl-5 lg:pr-4 lg:py-3 lg:text-lg'} ${open ? 'bg-white text-stone-900' : 'bg-white/12 hover:bg-white/22'}`}
                >
                  {name}
                  {open
                    ? <X aria-hidden="true" className="w-4 h-4" />
                    : !loading && !error && <span className={`text-sm ${count > 0 ? 'text-lamp' : 'text-white/70'}`}>{countHomes(count)}</span>}
                </button>
              );
            })}
          </div>

          {city && isFlat && (
            <div className="enter mt-8 lg:w-[36rem]">
              <SectorMap city={city} areas={areas} selected={area} onSelect={selectArea} />
            </div>
          )}
        </div>
      </div>

      {!isFlat && (
        <CityStage
          properties={properties}
          city={city}
          area={area}
          onPickCity={selectCity}
          onPickArea={selectArea}
          onFail={() => setIsFlat(true)}
          getLeftInset={getLeftInset}
          className="relative h-[25rem] sm:h-[34rem] lg:mt-0 lg:h-auto lg:absolute lg:inset-0"
        />
      )}

      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 sm:pb-28 lg:pointer-events-none">
        <div className="lg:w-[27rem] lg:pointer-events-auto">
          {city && <AreaPanel city={city} area={area} homes={homes} loading={loading} error={error} />}
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
