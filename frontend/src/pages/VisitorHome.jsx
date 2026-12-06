import { useState } from 'react';
import AppHeader from '../components/AppHeader';
import { searchLocations } from '../lib/locations';
import { VISITOR_ITEMS } from '../lib/visitorHome';
import './RequestHelp.css';
import './SearchLocation.css';
import './Home.css';

// Story 31: a Visitor searches for a location right away, with no account.
// `actions` maps each button to the screen it opens.
export default function VisitorHome({ actions, onBack }) {
  const [query, setQuery] = useState('');
  const [outcome, setOutcome] = useState(null);

  const search = (event) => {
    event.preventDefault();
    setOutcome(searchLocations(query));
  };

  const results = outcome?.ok ? outcome.results : [];

  return (
    <div className="screen">
      <AppHeader subtitle="Visitor" onBack={onBack} />

      <main className="content home">
        <h2 className="page-title">Welcome, Visitor</h2>
        <p>Find a place on campus. You do not need an account.</p>

        <form className="search__form" onSubmit={search}>
          <label htmlFor="visitor-search">Location name</label>
          <input
            id="visitor-search"
            type="text"
            value={query}
            placeholder="Bookstore"
            onChange={(event) => setQuery(event.target.value)}
          />
          <button className="btn btn--primary" type="submit">
            Search
          </button>
        </form>

        {outcome?.ok && (
          <ul className="search__results">
            {results.map((place) => (
              <li key={place.id}>
                <article className="search__place">
                  <h3>{place.name}</h3>
                  <p>{place.where}</p>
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

        <section className="homegroup" aria-labelledby="visitor-next">
          <h3 id="visitor-next" className="homegroup__title">What do you need?</h3>
          <ul className="homegroup__list">
            {VISITOR_ITEMS.map((item) => (
              <li key={item.action}>
                <button
                  type="button"
                  className={`homecard ${item.primary ? 'homecard--primary' : ''}`}
                  onClick={actions[item.action]}
                >
                  <span className="homecard__label">{item.label}</span>
                  <span className="homecard__hint">{item.hint}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
