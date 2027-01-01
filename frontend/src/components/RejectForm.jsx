import { useState } from 'react';
import { DANGER, FIELD, LABEL, OUTLINE } from '../utils/styles';

const COMMON_REASONS = [
  'Photos are unclear or missing rooms',
  'The rent looks incorrect',
  'The address is incomplete',
  'This looks like a duplicate listing',
];

/**
 * Asks the admin why a listing is being rejected. The owner sees this text.
 */
function RejectForm({ onReject, onCancel }) {
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await onReject(reason);
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="mt-5 max-w-xl">
      <label htmlFor="reason" className={LABEL}>What should the owner fix?</label>
      <div className="flex flex-wrap gap-2 mb-3">
        {COMMON_REASONS.map((text) => (
          <button key={text} type="button" onClick={() => setReason(text)} className="px-3 py-1.5 text-sm text-left rounded-2xl border border-stone-400 hover:bg-stone-200/70 transition-colors">
            {text}
          </button>
        ))}
      </div>
      <textarea
        id="reason"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        maxLength={500}
        rows={3}
        required
        autoFocus
        placeholder="The owner will see this message"
        className={`${FIELD} h-auto py-3`}
      />
      <div className="flex gap-3 mt-3">
        <button type="submit" disabled={saving || !reason.trim()} className={DANGER}>{saving ? 'Rejecting...' : 'Reject listing'}</button>
        <button type="button" onClick={onCancel} className={OUTLINE}>Cancel</button>
      </div>
    </form>
  );
}

export default RejectForm;
