/**
 * Shown when a list has nothing in it, with a way forward
 */
function EmptyState({ title, children }) {
  return (
    <div className="border-t-4 border-stone-900 pt-6 max-w-lg">
      <h2 className="text-2xl font-bold">{title}</h2>
      <div className="mt-2 text-lg text-stone-700">{children}</div>
    </div>
  );
}

export default EmptyState;
