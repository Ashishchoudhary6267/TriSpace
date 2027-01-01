/**
 * Shows the owner why an admin rejected their listing
 */
function RejectionReason({ listing }) {
  if (listing.status !== 'Rejected' || !listing.rejectionReason) return null;
  return (
    <div className="my-4 p-4 bg-white border-2 border-brick-600 rounded-2xl">
      <p className="font-bold text-brick-700">What to fix</p>
      <p className="whitespace-pre-line break-words">{listing.rejectionReason}</p>
    </div>
  );
}

export default RejectionReason;
