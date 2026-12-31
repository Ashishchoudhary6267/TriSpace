/**
 * Shows the owner why an admin rejected their listing
 */
function RejectionReason({ listing }) {
  if (listing.status !== 'Rejected' || !listing.rejectionReason) return null;
  return (
    <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-900">
      <p className="font-bold">What to fix</p>
      <p className="whitespace-pre-line break-words">{listing.rejectionReason}</p>
    </div>
  );
}

export default RejectionReason;
