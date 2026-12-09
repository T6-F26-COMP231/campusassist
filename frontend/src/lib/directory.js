// Story 14 and Story 36 share this search. An entry is { id, name, office, department }.
export const NAME_REQUIRED_MESSAGE = "Enter a faculty member's name to search.";
export const NO_MATCH_MESSAGE = 'No faculty members were found.';
export const STAFF_NAME_REQUIRED_MESSAGE = "Enter a colleague's name to search.";
export const STAFF_NO_MATCH_MESSAGE = 'No colleagues were found.';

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

// Published Progress Campus offices. The same people the directory model stores.
export const COLLEAGUE_DIRECTORY = [
  { id: 'michelle-johnson', name: 'Michelle Johnson', office: 'L3-06', department: 'Librarian' },
  { id: 'richard-sims', name: 'Richard Sims', office: 'L3-06', department: 'Librarian' },
  { id: 'muyi-ogunleye', name: 'Muyi Ogunleye', office: 'L3-06', department: 'Librarian' },
  { id: 'mary-devine', name: 'Mary Devine', office: 'C306', department: 'Chairperson' },
  { id: 'shirley-lamarre', name: 'Shirley Lamarre', office: 'C306', department: 'Program Coordinator' },
  { id: 'david-weatherhead', name: 'David Weatherhead', office: 'C108E', department: 'Chairperson' },
  { id: 'kathryn-pratt', name: 'Kathryn Pratt', office: 'C108B', department: 'Program Coordinator' },
];

export function searchDirectory(query, entries = [], view = CAMPUS_VIEW) {
  const name = typeof query === 'string' ? query.trim() : '';

  if (!name) return { ok: false, error: view.nameRequired };

  const needle = name.toLowerCase();
  const results = entries.filter((entry) => entry?.name?.toLowerCase().includes(needle));

  if (results.length === 0) return { ok: false, error: view.noMatch, results: [] };
  return { ok: true, query: name, results };
}

export function resultsSummary(count, view = CAMPUS_VIEW) {
  if (count === 0) return '';
  return `${count} ${count === 1 ? view.one : view.many} found`;
}

export function loadColleagueDirectory() {
  return Promise.resolve({ ok: true, entries: COLLEAGUE_DIRECTORY });
}
