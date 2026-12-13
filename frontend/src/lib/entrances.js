// Story 33: a Visitor finds an accessible entrance so they can enter a building easily.
// An entrance is { id, name, building, metres, features }. metres is the walking distance
// used to show the closest entrance first. features is a list such as 'Ramp'.
// The list comes from the backend (GET /api/entrances).
const API_BASE = (import.meta.env?.VITE_API_URL ?? '').replace(/\/$/, '');

export const ENTRANCES_NOT_CONNECTED_MESSAGE =
  'The accessible entrances cannot be shown right now. Please try again.';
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

// The accessible entrances in one building ('' = all of campus). The closest
// entrance comes first. Entrances with no distance are ordered by building and then name.
// The list that was passed in is not changed.
export function filterEntrances(entrances = [], building = '') {
  return entrances
    .filter(
      (entrance) =>
        isAccessibleEntrance(entrance) && entrance?.name && (building === '' || entrance.building === building),
    )
    .sort(
      (a, b) =>
        distanceOrder(a, b) ||
        (a.building || '').localeCompare(b.building || '', undefined, { sensitivity: 'base' }) ||
        a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }),
    );
}

// Closest first when both entrances have a distance in metres.
const hasDistance = (entrance) => Number.isFinite(entrance?.metres);
function distanceOrder(a, b) {
  if (hasDistance(a) && hasDistance(b)) return a.metres - b.metres;
  if (hasDistance(a) !== hasDistance(b)) return hasDistance(a) ? -1 : 1;
  return 0;
}

// "2 accessible entrances"
export function entrancesSummary(count) {
  if (count === 0) return '';
  return `${count} ${count === 1 ? 'accessible entrance' : 'accessible entrances'}`;
}

// Loads the accessible entrances from the backend.
// Resolves to { ok: true, entrances } or { ok: false, error }.
export async function loadEntrances(fetchImpl = fetch) {
  try {
    const response = await fetchImpl(`${API_BASE}/api/entrances`);
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success || !Array.isArray(data.entrances)) {
      return { ok: false, error: ENTRANCES_NOT_CONNECTED_MESSAGE };
    }
    const entrances = data.entrances.map((entrance) => ({
      ...entrance,
      id: entrance.id || entrance.entranceId,
    }));
    return { ok: true, entrances };
  } catch {
    return { ok: false, error: ENTRANCES_NOT_CONNECTED_MESSAGE };
  }
}
