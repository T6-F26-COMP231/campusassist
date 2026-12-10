// Story 15: resource-office directory loaded from GET /api/resource-offices.
export const OFFICES_NOT_CONNECTED_MESSAGE =
  'The resource offices cannot be shown. Listing resource offices is not available yet.';
export const NO_OFFICES_MESSAGE = 'No resource offices are listed yet.';
export const OFFICES_UNREACHABLE_MESSAGE = 'Could not connect to the server. Please try again.';

const API_BASE = (import.meta.env?.VITE_API_URL || '').replace(/\/$/, '');

export function sortedOffices(offices = []) {
  return (Array.isArray(offices) ? offices : [])
    .filter((office) => typeof office?.name === 'string' && office.name.trim())
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
}

export function officesSummary(count) {
  if (count === 0) return '';
  return `${count} ${count === 1 ? 'resource office' : 'resource offices'}`;
}

// Only IDs present in the route map may be opened as destinations.
export function officeRouteTarget(office, routePlaceIds) {
  const id = String(office?.routePlaceId ?? '');
  return id && routePlaceIds.includes(id) ? id : null;
}

export async function loadResourceOffices(fetcher = globalThis.fetch) {
  try {
    const response = await fetcher(`${API_BASE}/api/resource-offices`);
    const body = await response.json().catch(() => ({}));
    if (!response.ok || body.success === false) {
      return { ok: false, error: response.status === 404
        ? OFFICES_NOT_CONNECTED_MESSAGE
        : (body.message || 'Unable to load resource offices.') };
    }
    if (!Array.isArray(body.offices)) {
      return { ok: false, error: 'Unable to load resource offices.' };
    }
    return { ok: true, offices: sortedOffices(body.offices.filter(
      (office) => office && typeof office.where === 'string' && office.where.trim()
    )) };
  } catch {
    return { ok: false, error: OFFICES_UNREACHABLE_MESSAGE };
  }
}
