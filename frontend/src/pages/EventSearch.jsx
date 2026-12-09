import { useState } from 'react';
import AppHeader from '../components/AppHeader';
import { searchEvents } from '../lib/events';
import './RequestHelp.css';
import './SearchLocation.css';

export default function EventSearch({ onBack }) {
  const [query, setQuery] = useState('');
  const [outcome, setOutcome] = useState(null);

  const search = (event) => {
    event.preventDefault();
    setOutcome(searchEvents(query));
  };

  const results = outcome?.ok ? outcome.results : [];

  return (
    <div className="screen">
      <AppHeader subtitle="Find an Event" onBack={onBack} />

      <main className="content">
        <h2 className="page-title">Find an Event</h2>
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
                </article>
              </li>
            ))}
          </ul>
        )}

        {outcome && !outcome.ok && (
          <p className="search__empty" role="status">
            {outcome.error}
          </p>
        )}
      </main>
    </div>
  );
}
