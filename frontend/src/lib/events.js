import { placeIdForLocation } from './routes.js';

// Story 32: a Visitor finds the room for an event they are attending.
// An event is { id, name, room }. The list comes from the backend: GET /api/events.
export const EVENTS_NOT_CONNECTED_MESSAGE =
  'The events cannot be shown. Finding an event is not available yet.';
export const NAME_REQUIRED_MESSAGE = 'Enter an event name to search.';
export const NO_MATCH_MESSAGE = 'No events were found.';
export const UNREACHABLE_MESSAGE = 'Could not connect to the server. Please try again.';

const API_BASE = (import.meta.env?.VITE_API_URL || '').replace(/\/$/, '');

// The events whose name contains the search text, ignoring case.
export function searchEvents(query, events = []) {
  const name = typeof query === 'string' ? query.trim() : '';

  if (!name) {
    return { ok: false, error: NAME_REQUIRED_MESSAGE };
  }

  const needle = name.toLowerCase();
  const results = events.filter((event) => event?.name?.toLowerCase().includes(needle));

  if (results.length === 0) {
    return { ok: false, error: NO_MATCH_MESSAGE, results: [] };
  }

  return { ok: true, query: name, results };
}

// Story 32 (#351): load the events from the backend. It never makes up events.
// Resolves to { ok: true, events } or { ok: false, error }.
export async function loadEvents(fetchImpl = globalThis.fetch) {
  try {
    const response = await fetchImpl(`${API_BASE}/api/events`);

    // The events route does not exist yet on a server that has not been updated.
    if (response.status === 404) return { ok: false, error: EVENTS_NOT_CONNECTED_MESSAGE };

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !Array.isArray(data.events)) {
      return { ok: false, error: data.message || EVENTS_NOT_CONNECTED_MESSAGE };
    }

    const events = data.events
      .filter((event) => event && event.name && event.room)
      .map((event) => ({
        id: String(event.id ?? event._id ?? event.name),
        name: event.name,
        room: event.room,
      }));

    return { ok: true, events };
  } catch {
    return { ok: false, error: UNREACHABLE_MESSAGE };
  }
}

// Choosing an event room starts directions to that room on the walkable map.
export function directionsForEventRoom(room) {
  const place = typeof room === 'string' ? room.trim() : '';

  if (!place) {
    return { ok: false, error: 'This event has no room, so directions cannot start.' };
  }

  const placeId = placeIdForLocation(place);

  if (!placeId) {
    return { ok: false, error: 'That room is not on the map, so directions cannot start.' };
  }

  return { ok: true, room: place, placeId };
}
