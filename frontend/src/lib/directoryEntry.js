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


const API_BASE = (import.meta.env?.VITE_API_URL || '').replace(/\/$/, '');

// Story 30: save a new office location for one existing entry.
export async function saveEntryLocation(id, location, fetchImpl = globalThis.fetch) {
  const officeLocation = clean(location);
  if (!officeLocation) return { ok: false, error: EMPTY_LOCATION_MESSAGE };
  if (!id) return { ok: false, error: 'Choose a directory entry.' };

  try {
    const response = await fetchImpl(`${API_BASE}/api/directory/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ officeLocation }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success || !data.entry) {
      return { ok: false, error: data.message || 'Unable to update directory entry.' };
    }
    return { ok: true, entry: data.entry };
  } catch {
    return { ok: false, error: 'Could not connect to the server. Please try again.' };
  }
}
