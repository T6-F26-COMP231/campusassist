// Story 33: a Visitor finds an accessible entrance so they can enter a building easily.
// An entrance is { id, name, building, features }. features is a list such as 'Ramp'.
// The list comes from the backend.
export const ENTRANCES_NOT_CONNECTED_MESSAGE =
  'The accessible entrances cannot be shown. Listing accessible entrances is not available yet.';
export const NO_ENTRANCES_MESSAGE = 'No accessible entrances are listed yet.';
export const NO_ENTRANCES_IN_BUILDING_MESSAGE = 'No accessible entrances are listed for that building.';
// The entrances a Visitor may see. An entrance marked accessible: false is left out.
export const isAccessibleEntrance = (entrance) => entrance?.accessible !== false;

// The buildings that have at least one accessible entrance, in alphabetical order.
export function entranceBuildings(entrances = []) {
  return [
    ...new Set(
      entrances
        .filter(isAccessibleEntrance)
        .map((entrance) => entrance?.building)
        .filter(Boolean),
    ),
  ].sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: 'base' }),
  );
}

// The accessible entrances in one building ('' = all of campus), ordered by building and then name.
// The list that was passed in is not changed.
export function filterEntrances(entrances = [], building = '') {
  return entrances
    .filter(
      (entrance) =>
        isAccessibleEntrance(entrance) && entrance?.name && (building === '' || entrance.building === building),
    )
    .sort(
      (a, b) =>
        (a.building || '').localeCompare(b.building || '', undefined, { sensitivity: 'base' }) ||
        a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }),
    );
}

// "2 accessible entrances"
export function entrancesSummary(count) {
  if (count === 0) return '';
  return `${count} ${count === 1 ? 'accessible entrance' : 'accessible entrances'}`;
}

// Stands in until there is a backend for entrances. It never makes up entrances.
export async function loadEntrances() {
  return { ok: false, error: ENTRANCES_NOT_CONNECTED_MESSAGE };
}
