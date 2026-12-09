// Events a visitor can search by name. Each room is a Progress Campus room
// the directions already know. The event search route can pass its own list.
export const EVENTS = [
  { id: 'orientation', name: 'New Student Orientation', room: 'A3-74' },
  { id: 'open-house', name: 'Campus Open House', room: 'Bookstore (B2-02)' },
];

export function searchEvents(query, events = EVENTS) {
  const name = typeof query === 'string' ? query.trim() : '';

  if (!name) {
    return { ok: false, error: 'Enter an event name to search.' };
  }

  const needle = name.toLowerCase();
  const results = events.filter((event) => event.name.toLowerCase().includes(needle));

  if (results.length === 0) {
    return { ok: false, error: 'No events were found.', results: [] };
  }

  return { ok: true, query: name, results };
}
