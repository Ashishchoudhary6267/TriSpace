import { useEffect, useMemo, useRef, useState } from 'react';
import { getAverageRent, groupByArea } from '../utils/areas';
import { layoutCity } from '../utils/cityLayout';
import { CITIES } from '../utils/constants';
import { formatCurrency, formatShortRent } from '../utils/helpers';

const noop = () => {};

function AreaButton({ tile, selected, visible, index, labelRef, onSelect, onHover }) {
  const count = tile.homes.length;
  const rent = count > 0 ? getAverageRent(tile.homes) : null;
  let style = 'text-white/75 hover:text-white';
  if (count > 0) style = 'bg-lamp text-stone-900 shadow-lg shadow-black/30';
  if (selected) style = 'bg-brick-500 text-white shadow-lg shadow-black/30';

  return (
    <div ref={labelRef} className="absolute left-0 top-0">
      <button
        onClick={() => onSelect(tile.name)}
        onPointerEnter={() => onHover(`${tile.city}/${tile.name}`)}
        onPointerLeave={() => onHover(null)}
        aria-pressed={selected}
        aria-label={count > 0
          ? `${tile.name}: ${count} ${count === 1 ? 'home' : 'homes'}, average rent ${formatCurrency(rent)}`
          : `${tile.name}: no homes listed`}
        style={{ transitionDelay: visible ? `${index * 9}ms` : '0ms' }}
        className={`min-w-8 min-h-8 sm:min-w-9 sm:min-h-9 px-1.5 rounded-full flex flex-col items-center justify-center font-display font-bold leading-none whitespace-nowrap transition duration-300 ${tile.label.length > 2 ? 'text-[0.6875rem] sm:text-sm' : 'text-sm sm:text-base'} ${style} ${visible ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}
      >
        {tile.label}
        {rent && <span className="hidden sm:block mt-0.5 font-sans text-[0.6875rem] font-semibold">{formatShortRent(rent)}</span>}
      </button>
    </div>
  );
}

/**
 * The 3D model of Tricity. With a city chosen, the camera flies to it and its
 * areas become buttons. Without onPickCity it is only a picture.
 */
function CityStage({ properties, city = null, area = null, onPickCity, onPickArea = noop, onFail = noop, getLeftInset, className = '' }) {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const labels = useRef(new Map());
  const handlers = useRef({});
  const [ready, setReady] = useState(false);
  const [arrivedAt, setArrivedAt] = useState(undefined);

  const layout = useMemo(() => CITIES.flatMap((name) => layoutCity(name, groupByArea(properties, name))), [properties]);

  useEffect(() => {
    handlers.current = { city, onPickCity, onPickArea, onFail, getLeftInset };
  });

  useEffect(() => {
    let scene;
    let cancelled = false;
    const isPicture = !handlers.current.onPickCity;

    // three.js is large, so it loads after the page itself
    import('../utils/cityScene')
      .then(({ createCityScene }) => {
        if (cancelled) return;
        scene = createCityScene({
          container: containerRef.current,
          still: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          getLabels: () => labels.current,
          getRegion: ({ width, height }, isCity) => {
            // From a distance the cities sit low, beside the short buttons only
            const left = (handlers.current.getLeftInset?.() || 0) * (isCity ? 1 : 0.8);
            const side = Math.min(40, width * 0.03);
            // The overview leaves room for the hills and sky. The search box covers the bottom edge.
            return { left: left + side, right: width - side, top: height * (isCity ? 0.1 : 0.46), bottom: height - (width < 1024 ? 36 : 88) };
          },
          onArrive: () => setArrivedAt(handlers.current.city),
          onPick: isPicture ? null : (tile) => {
            const { city: current, onPickCity: pickCity, onPickArea: pickArea } = handlers.current;
            if (!current) pickCity(tile.city);
            else if (tile.city === current) pickArea(tile.name);
          },
        });
        sceneRef.current = scene;
        setReady(true);
      })
      .catch((error) => {
        console.warn('3D view is not available:', error);
        if (!cancelled) handlers.current.onFail();
      });

    return () => {
      cancelled = true;
      scene?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (ready) sceneRef.current?.setTiles(layout);
  }, [ready, layout]);

  useEffect(() => {
    if (ready) sceneRef.current?.select(city, area);
  }, [ready, city, area]);

  useEffect(() => {
    sceneRef.current?.refreshLabels();
  });

  const setLabel = (key) => (element) => {
    if (element) labels.current.set(key, element);
    else labels.current.delete(key);
  };
  const tiles = ready && city ? layout.filter((tile) => tile.city === city) : [];
  const interactive = Boolean(onPickCity);

  return (
    <div ref={containerRef} className={`stage overflow-hidden transition-opacity duration-1000 ${ready ? 'opacity-100' : 'opacity-0'} ${className}`}>
      {interactive && !city && CITIES.map((name) => (
        // The buttons beside the model do the same and work from the keyboard
        <span key={name} ref={setLabel(name)} aria-hidden="true" className="absolute left-0 top-0 pointer-events-none font-display font-bold text-white text-base sm:text-xl [text-shadow:0_2px_12px_rgb(0_0_0/0.7)]">
          {name}
        </span>
      ))}
      {tiles.map((tile, index) => (
        <AreaButton
          key={`${tile.city}/${tile.name}`}
          tile={tile}
          index={index}
          selected={tile.name === area}
          visible={arrivedAt === city}
          labelRef={setLabel(`${tile.city}/${tile.name}`)}
          onSelect={onPickArea}
          onHover={(key) => sceneRef.current?.highlight(key)}
        />
      ))}
    </div>
  );
}

export default CityStage;
