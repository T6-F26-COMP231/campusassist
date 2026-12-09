// Story 14: a Campus User looks up a faculty member's office.
// An entry is { id, name, office, department }. The list comes from the backend.
export const DIRECTORY_NOT_CONNECTED_MESSAGE =
  'The directory cannot be shown. Looking up a faculty office is not available yet.';
export const NAME_REQUIRED_MESSAGE = "Enter a faculty member's name to search.";
export const NO_MATCH_MESSAGE = 'No faculty members were found.';

// Story 36: a Faculty Staff member looks up a colleague, so the screen says "colleague".
export const STAFF_NAME_REQUIRED_MESSAGE = "Enter a colleague's name to search.";
export const STAFF_NO_MATCH_MESSAGE = 'No colleagues were found.';

// The words each screen uses. The Campus User looks up a faculty member; Faculty Staff look up a colleague.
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

// The entries whose name contains the search text, ignoring case.
export function searchDirectory(query, entries = [], view = CAMPUS_VIEW) {
  const name = typeof query === 'string' ? query.trim() : '';

  if (!name) return { ok: false, error: view.nameRequired };

  const needle = name.toLowerCase();
  const results = entries.filter((entry) => entry?.name?.toLowerCase().includes(needle));

  if (results.length === 0) return { ok: false, error: view.noMatch, results: [] };
  return { ok: true, query: name, results };
}

// "2 faculty members found"
export function resultsSummary(count, view = CAMPUS_VIEW) {
  if (count === 0) return '';
  return `${count} ${count === 1 ? view.one : view.many} found`;
}

// Stands in until there is a backend for the directory. It never makes up faculty members.
export async function loadDirectory() {
  return { ok: false, error: DIRECTORY_NOT_CONNECTED_MESSAGE };
}
