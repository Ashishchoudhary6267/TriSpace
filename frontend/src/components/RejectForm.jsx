import { useState } from 'react';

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
    <form onSubmit={handleSubmit} className="w-full sm:w-96 space-y-3">
      <label htmlFor="reason" className="block font-semibold text-stone-900">
        What should the owner fix?
      </label>
      <div className="flex flex-wrap gap-2">
        {COMMON_REASONS.map((text) => (
          <button
            key={text}
            type="button"
            onClick={() => setReason(text)}
            className="px-3 py-1 text-sm text-left rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-100 transition"
          >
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
        className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
      />
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving || !reason.trim()}
          className="px-4 py-2 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition disabled:bg-stone-400"
        >
          {saving ? 'Rejecting...' : 'Reject listing'}
        </button>
        <button type="button" onClick={onCancel} className="px-4 py-2 font-semibold text-stone-700 hover:underline">
          Cancel
        </button>
      </div>
    </form>
  );
}

export default RejectForm;
