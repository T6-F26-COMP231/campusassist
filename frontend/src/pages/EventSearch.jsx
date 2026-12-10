import { useEffect, useState } from 'react';
import AppHeader from '../components/AppHeader';
import { directionsForEventRoom, loadEvents, searchEvents } from '../lib/events';
import './RequestHelp.css';
import './SearchLocation.css';

// Story 32: the Visitor finds the room for an event.
// Story 32 (#351): the events come from the backend.
// Choosing a room starts Get Directions with that room as the destination.
// loadList resolves to { ok: true, events } or { ok: false, error }.
// It must stay the same function between renders, or the events load again.
export default function EventSearch({ onBack, onChooseRoom, loadList = loadEvents }) {
  const [load, setLoad] = useState({ loading: true, error: '', events: [], attempt: 0 });
  const [query, setQuery] = useState('');
  const [outcome, setOutcome] = useState(null);
  const [roomMessage, setRoomMessage] = useState('');

  useEffect(() => {
    let cancelled = false;

    loadList().then((result) => {
      if (cancelled) return;
      setLoad((current) => ({
        ...current,
        loading: false,
        error: result.ok ? '' : result.error,
        events: result.ok ? result.events : [],
      }));
    });

    return () => {
      cancelled = true;
    };
  }, [load.attempt, loadList]);

  const retry = () =>
    setLoad((current) => ({ ...current, loading: true, error: '', attempt: current.attempt + 1 }));

  const search = (event) => {
    event.preventDefault();
    setRoomMessage('');
    setOutcome(searchEvents(query, load.events));
  };

  const chooseRoom = (room) => {
    const result = directionsForEventRoom(room);
    if (!result.ok) {
      setRoomMessage(result.error);
      return;
    }
    setRoomMessage('');
    onChooseRoom?.(result.placeId);
  };

  const results = outcome?.ok ? outcome.results : [];

  return (
    <div className="screen">
      <AppHeader subtitle="Find an Event" onBack={onBack} />

      <main className="content">
        <h2 className="page-title">Find an Event</h2>

        {load.loading ? (
          <p className="search__empty" role="status">Loading the events...</p>
        ) : load.error ? (
          <>
            <div className="notice notice--error" role="alert">
              <span className="notice__icon" aria-hidden="true">!</span>
              {load.error}
            </div>
            <button type="button" className="btn btn--secondary" onClick={retry}>
              Try again
            </button>
          </>
        ) : (
          <>
            <p className="search__intro">Enter an event name, such as New Student Orientation.</p>

            <form className="search__form" onSubmit={search}>
              <label htmlFor="event-search">Event name</label>
              <input
                id="event-search"
                type="text"
                value={query}
                placeholder="New Student Orientation"
                onChange={(event) => setQuery(event.target.value)}
              />
              <button className="btn btn--primary" type="submit">
                Search
              </button>
            </form>

            {outcome?.ok && (
              <ul className="search__results">
                {results.map((item) => (
                  <li key={item.id}>
                    <article className="search__place">
                      <h3>{item.name}</h3>
                      <p>Room: {item.room}</p>
                      <button
                        type="button"
                        className="btn btn--secondary"
                        onClick={() => chooseRoom(item.room)}
                      >
                        Choose {item.room}
                      </button>
                    </article>
                  </li>
                ))}
              </ul>
            )}

            {roomMessage && (
              <p className="search__empty" role="status">
                {roomMessage}
              </p>
            )}

            {outcome && !outcome.ok && (
              <p className="search__empty" role="status">
                {outcome.error}
              </p>
            )}
          </>
        )}
      </main>
    </div>
  );
}
