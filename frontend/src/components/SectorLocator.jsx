import { CHANDIGARH_GRID } from '../utils/areas';

/**
 * Small picture of the Chandigarh plan with one sector marked.
 * With no sector it is just the pattern.
 */
function SectorLocator({ sector, tileClass = 'bg-stone-300', className = '' }) {
  return (
    <div
      {...(sector ? { role: 'img', 'aria-label': `Sector ${sector} marked on the Chandigarh sector plan` } : { 'aria-hidden': true })}
      className={`grid grid-cols-9 gap-1 ${className}`}
    >
      {CHANDIGARH_GRID.flat().map((number, index) => {
        if (!number) return <span key={index} />;
        const here = number === sector;
        return (
          <span key={index} className={`aspect-[6/5] rounded-[2px] flex items-center justify-center text-xs font-bold ${here ? 'bg-brick-600 text-white' : tileClass}`}>
            {here && number}
          </span>
        );
      })}
    </div>
  );
}

export default SectorLocator;
