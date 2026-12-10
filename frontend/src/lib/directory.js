// Story 14 (#358/#359): Search faculty names and load office details from MongoDB.
// An entry is { id, name, office, department }.
export const DIRECTORY_NOT_CONNECTED_MESSAGE =
  'The directory cannot be shown. Looking up a faculty office is not available yet.';
export const NAME_REQUIRED_MESSAGE = "Enter a faculty member's name to search.";
export const NO_MATCH_MESSAGE = 'No faculty members were found.';
export const UNREACHABLE_MESSAGE = 'Could not connect to the server. Please try again.';

const API_BASE = (import.meta.env?.VITE_API_URL || '').replace(/\/$/, '');

// Story 36: a Faculty Staff member looks up a colleague.
export const STAFF_NAME_REQUIRED_MESSAGE = "Enter a colleague's name to search.";
export const STAFF_NO_MATCH_MESSAGE = 'No colleagues were found.';

// The words each screen uses.
export const CAMPUS_VIEW = {
  subtitle: 'Faculty Directory',
  title: 'Faculty Directory',
  intro: "Enter a faculty member's name to find their office.",
  label: "Faculty member's name",
  nameRequired: NAME_REQUIRED_MESSAGE,
  noMatch: NO_MATCH_MESSAGE,
  one: 'faculty member',
  many: 'faculty members',
};

export const STAFF_VIEW = {
  subtitle: 'Find a Colleague',
  title: 'Find a Colleague',
  intro: "Enter a colleague's name to find their office.",
  label: "Colleague's name",
  nameRequired: STAFF_NAME_REQUIRED_MESSAGE,
  noMatch: STAFF_NO_MATCH_MESSAGE,
  one: 'colleague',
  many: 'colleagues',
};

// Search entries by partial name, ignoring case.
export function searchDirectory(query, entries = [], view = CAMPUS_VIEW) {
  const name = typeof query === 'string' ? query.trim() : '';

  if (!name) return { ok: false, error: view.nameRequired };

  const needle = name.toLowerCase();
  const results = entries.filter((entry) =>
    typeof entry?.name === 'string' && entry.name.toLowerCase().includes(needle));

  if (results.length === 0) return { ok: false, error: view.noMatch, results: [] };
  return { ok: true, query: name, results };
}

// Displays the correct wording for Campus Users and Faculty Staff.
export function resultsSummary(count, view = CAMPUS_VIEW) {
  if (count === 0) return '';
  return `${count} ${count === 1 ? view.one : view.many} found`;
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
