// Story 14: a Campus User looks up a faculty member's office.
// An entry is { id, name, office, department }. The list comes from the backend.
export const DIRECTORY_NOT_CONNECTED_MESSAGE =
  'The directory cannot be shown. Looking up a faculty office is not available yet.';
export const NAME_REQUIRED_MESSAGE = "Enter a faculty member's name to search.";
export const NO_MATCH_MESSAGE = 'No faculty members were found.';

// The entries whose name contains the search text, ignoring case.
export function searchDirectory(query, entries = []) {
  const name = typeof query === 'string' ? query.trim() : '';

  if (!name) return { ok: false, error: NAME_REQUIRED_MESSAGE };

  const needle = name.toLowerCase();
  const results = entries.filter((entry) => entry?.name?.toLowerCase().includes(needle));

  if (results.length === 0) return { ok: false, error: NO_MATCH_MESSAGE, results: [] };
  return { ok: true, query: name, results };
}

// "2 faculty members found"
export function resultsSummary(count) {
  if (count === 0) return '';
  return `${count} ${count === 1 ? 'faculty member' : 'faculty members'} found`;
}

// Stands in until there is a backend for the directory. It never makes up faculty members.
export async function loadDirectory() {
  return { ok: false, error: DIRECTORY_NOT_CONNECTED_MESSAGE };
}
