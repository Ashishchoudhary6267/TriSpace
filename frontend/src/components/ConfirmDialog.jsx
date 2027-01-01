import { useEffect, useRef } from 'react';
import { DANGER, OUTLINE } from '../utils/styles';

/**
 * Asks before doing something that can't be undone. Render it to open it.
 */
function ConfirmDialog({ title, children, confirmLabel, onConfirm, onCancel }) {
  const ref = useRef(null);

  // showModal() keeps focus inside the dialog and closes it on Escape
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => { e.preventDefault(); onCancel(); }}
      aria-labelledby="confirm-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md p-6 rounded-3xl bg-white enter text-stone-900 backdrop:bg-stone-900/60"
    >
      <h2 id="confirm-title" className="text-xl font-bold break-words">{title}</h2>
      <p className="mt-2 text-stone-700">{children}</p>
      <div className="flex justify-end gap-3 mt-6">
        <button onClick={onCancel} className={OUTLINE}>Cancel</button>
        <button onClick={onConfirm} className={DANGER}>{confirmLabel}</button>
      </div>
    </dialog>
  );
}

export default ConfirmDialog;
