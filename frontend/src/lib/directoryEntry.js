// Story 30: an administrator cannot save a directory entry without an office location.
export const EMPTY_LOCATION_MESSAGE =
  'An entry without a location is not saved. Tell us the office location.';

const clean = (value) => (typeof value === 'string' ? value.trim() : '');

// Returns the entry with the new location, or the refusal when the location is empty.
// The entry that was passed in is not changed.
export function applyEntryLocation(entry, location) {
  const value = clean(location);
  if (!value) return { ok: false, error: EMPTY_LOCATION_MESSAGE };
  return { ok: true, entry: { ...entry, location: value } };
}
