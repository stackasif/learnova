// Generate the next sequential ID like LRN-2026-001, LRN-TRN-001, or LRN-CRS-001
export async function generateNextId(Model, fieldName, prefix) {
  const docs = await Model.find({}, { [fieldName]: 1 }).lean();
  let maxNumber = 0;

  for (let i = 0; i < docs.length; i += 1) {
    const value = docs[i][fieldName];
    if (typeof value === 'string' && value.startsWith(prefix)) {
      const numberPart = Number.parseInt(value.slice(prefix.length), 10);
      if (!Number.isNaN(numberPart) && numberPart > maxNumber) {
        maxNumber = numberPart;
      }
    }
  }

  return `${prefix}${String(maxNumber + 1).padStart(3, '0')}`;
}

// Compute 1 or 2 letter initials from a full name
export function getInitials(fullName) {
  const parts = String(fullName || '').trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) {
    return 'LR';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// Format YYYY-MM-DD into "Jan 15, 2026" for display compatibility
export function formatDisplayDate(isoDate) {
  if (!isoDate) {
    return '';
  }
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}
