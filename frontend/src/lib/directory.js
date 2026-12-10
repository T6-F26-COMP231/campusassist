// Story 14 (#358/#359): Search faculty names and load office details from MongoDB.
// An entry is { id, name, office, department }.
export const DIRECTORY_NOT_CONNECTED_MESSAGE =
  'The directory cannot be shown. Looking up a faculty office is not available yet.';
export const NAME_REQUIRED_MESSAGE = "Enter a faculty member's name to search.";
export const NO_MATCH_MESSAGE = 'No faculty members were found.';
export const UNREACHABLE_MESSAGE = 'Could not connect to the server. Please try again.';

const API_BASE = (import.meta.env?.VITE_API_URL || '').replace(/\/$/, '');

export function searchDirectory(query, entries = []) {
  const name = typeof query === 'string' ? query.trim() : '';
  if (!name) return { ok: false, error: NAME_REQUIRED_MESSAGE };

  const needle = name.toLowerCase();
  const results = entries.filter((entry) =>
    typeof entry?.name === 'string' && entry.name.toLowerCase().includes(needle));

  if (results.length === 0) return { ok: false, error: NO_MATCH_MESSAGE, results: [] };
  return { ok: true, query: name, results };
}

export function resultsSummary(count) {
  if (count === 0) return '';
  return `${count} ${count === 1 ? 'faculty member' : 'faculty members'} found`;
}

// Resolves to { ok: true, entries } or { ok: false, error }.
export async function loadDirectory(fetchImpl = globalThis.fetch) {
  try {
    const response = await fetchImpl(`${API_BASE}/api/directory`);
    if (response.status === 404) return { ok: false, error: DIRECTORY_NOT_CONNECTED_MESSAGE };

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !Array.isArray(data.entries)) {
      return { ok: false, error: data.message || DIRECTORY_NOT_CONNECTED_MESSAGE };
    }

    const entries = data.entries
      .filter((entry) => typeof entry?.name === 'string' && entry.name.trim() &&
        typeof entry?.office === 'string' && entry.office.trim())
      .map((entry) => ({
        id: String(entry.id ?? entry._id ?? entry.name),
        name: entry.name,
        office: entry.office,
        department: typeof entry.department === 'string' ? entry.department : '',
      }));

    return { ok: true, entries };
  } catch {
    return { ok: false, error: UNREACHABLE_MESSAGE };
  }
}
