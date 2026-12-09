// Story 15: a Campus User finds a campus resource office, such as the Bookstore.
// An office is { id, name, where, services }. The list comes from the backend.
export const OFFICES_NOT_CONNECTED_MESSAGE =
  'The resource offices cannot be shown. Listing resource offices is not available yet.';
export const NO_OFFICES_MESSAGE = 'No resource offices are listed yet.';

// The offices in alphabetical order. The list that was passed in is not changed.
export function sortedOffices(offices = []) {
  return offices
    .filter((office) => office?.name)
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
}

// "2 resource offices"
export function officesSummary(count) {
  if (count === 0) return '';
  return `${count} ${count === 1 ? 'resource office' : 'resource offices'}`;
}

// Stands in until there is a backend for resource offices. It never makes up offices.
export async function loadResourceOffices() {
  return { ok: false, error: OFFICES_NOT_CONNECTED_MESSAGE };
}
