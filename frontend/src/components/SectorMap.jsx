import { CHANDIGARH_GRID, getAverageRent, getNumberedAreas } from '../utils/areas';
import { formatCurrency, formatShortRent } from '../utils/helpers';

function Tile({ name, label, homes = [], selected, onSelect, compact, className = '' }) {
  const hasHomes = homes.length > 0;
  const rent = hasHomes ? getAverageRent(homes) : null;

  let style = 'bg-white text-stone-500 hover:bg-brand-100 hover:text-brand-800';
  if (hasHomes) style = 'bg-brand-600 text-white hover:bg-brand-700';
  if (selected) style = 'bg-brick-600 text-white';

  return (
    <button
      onClick={() => onSelect(name)}
      aria-pressed={selected}
      aria-label={hasHomes
        ? `${name}: ${homes.length} ${homes.length === 1 ? 'home' : 'homes'}, average rent ${formatCurrency(rent)}`
        : `${name}: no homes listed`}
      className={`flex flex-col items-center justify-center unfold rounded-lg leading-tight transition-colors ${style} ${className}`}
    >
      <span className={`font-display font-semibold ${compact ? 'text-sm' : 'text-sm sm:text-lg'}`}>{label}</span>
      {hasHomes && !compact && <span className="hidden sm:block text-xs font-medium">{formatShortRent(rent)}</span>}
    </button>
  );
}

/**
 * A city as tappable areas. Chandigarh follows its real sector plan;
 * Mohali and Panchkula are listed by number. 'compact' fits a narrow column.
 */
function SectorMap({ city, areas, selected, onSelect, compact = false }) {
  if (city === 'Chandigarh') {
    const planned = new Set(CHANDIGARH_GRID.flat().filter(Boolean).map((n) => `Sector ${n}`));
    const others = [...areas.keys()].filter((name) => !planned.has(name));
    return (
      <div>
        <div className={`grid grid-cols-9 gap-1 ${compact ? '' : 'sm:gap-1.5'}`}>
          {CHANDIGARH_GRID.flat().map((number, index) => {
            if (!number) return <span key={`gap-${index}`} />;
            const name = `Sector ${number}`;
            return (
              <Tile key={name} name={name} label={number} homes={areas.get(name)} selected={selected === name} onSelect={onSelect} compact={compact} className={compact ? 'h-9' : 'h-10 sm:h-15'} />
            );
          })}
        </div>
        {others.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-4">
            {others.map((name) => (
              <Tile key={name} name={name} label={name} homes={areas.get(name)} selected={selected === name} onSelect={onSelect} compact={compact} className="px-3 py-2" />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-3 gap-1 ${compact ? '' : 'sm:grid-cols-5 sm:gap-1.5'}`}>
      {getNumberedAreas(city, areas).map((name) => (
        <Tile key={name} name={name} label={name} homes={areas.get(name)} selected={selected === name} onSelect={onSelect} compact={compact} className={`min-h-12 px-1 py-1.5 break-words ${compact ? '' : 'sm:min-h-15'}`} />
      ))}
    </div>
  );
}

export default SectorMap;
