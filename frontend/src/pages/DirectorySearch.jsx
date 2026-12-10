import { useEffect, useState } from 'react';
import AppHeader from '../components/AppHeader';
import { CAMPUS_VIEW, loadDirectory, resultsSummary, searchDirectory } from '../lib/directory';
import './RequestHelp.css';
import './SearchLocation.css';

// Story 14: the Campus User looks up a faculty member's office.
// Story 36: the same search for Faculty Staff, with `view` giving the words for a colleague.
// loadEntries resolves to { ok: true, entries } or { ok: false, error }.
// It must stay the same function between renders, or the directory loads again.
export default function DirectorySearch({ onBack, view = CAMPUS_VIEW, loadEntries = loadDirectory }) {
  const [load, setLoad] = useState({ loading: true, error: '', entries: [], attempt: 0 });
  const [query, setQuery] = useState('');
  const [outcome, setOutcome] = useState(null);

  useEffect(() => {
    let cancelled = false;

    loadEntries().then((result) => {
      if (cancelled) return;
      setLoad((current) => ({
        ...current,
        loading: false,
        error: result.ok ? '' : result.error,
        entries: result.ok ? result.entries : [],
      }));
    });

    return () => {
      cancelled = true;
    };
  }, [load.attempt, loadEntries]);

  const retry = () =>
    setLoad((current) => ({ ...current, loading: true, error: '', attempt: current.attempt + 1 }));

  const search = (event) => {
    event.preventDefault();
    setOutcome(searchDirectory(query, load.entries, view));
  };

  const results = outcome?.ok ? outcome.results : [];

  return (
    <div className="screen">
      <AppHeader subtitle={view.subtitle} onBack={onBack} />

      <main className="content">
        <h2 className="page-title">{view.title}</h2>

        {load.loading ? (
          <p className="search__empty" role="status">Loading the directory...</p>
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
            <p className="search__intro">{view.intro}</p>

            <form className="search__form" onSubmit={search}>
              <label htmlFor="directory-search">{view.label}</label>
              <input
                id="directory-search"
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <button className="btn btn--primary" type="submit">
                Search
              </button>
            </form>

            {outcome?.ok && (
              <>
                <p className="search__intro" role="status" aria-live="polite">
                  {resultsSummary(results.length, view)}
                </p>
                <ul className="search__results">
                  {results.map((entry) => (
                    <li key={entry.id}>
                      <article className="search__place">
                        <h3>{entry.name}</h3>
                        <p><strong>Office:</strong> {entry.office}</p>
                        {entry.department && <p><strong>Department:</strong> {entry.department}</p>}
                      </article>
                    </li>
                  ))}
                </ul>
              </>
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
