/**
 * Leans its content towards the mouse in 3D. Does nothing on touch screens,
 * or when the visitor prefers less movement (see .tilt in index.css).
 */
function Tilt({ children, className = '' }) {
  const handleMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    e.currentTarget.style.setProperty('--tilt-x', `${(0.5 - y) * 9}deg`);
    e.currentTarget.style.setProperty('--tilt-y', `${(x - 0.5) * 11}deg`);
    e.currentTarget.style.setProperty('--light-x', `${x * 100}%`);
    e.currentTarget.style.setProperty('--light-y', `${y * 100}%`);
  };
  const handleLeave = (e) => {
    e.currentTarget.style.setProperty('--tilt-x', '0deg');
    e.currentTarget.style.setProperty('--tilt-y', '0deg');
  };

  return (
    <div onPointerMove={handleMove} onPointerLeave={handleLeave} className={`tilt ${className}`}>
      <div className="tilt-inner relative">{children}</div>
    </div>
  );
}

export default Tilt;
