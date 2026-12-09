import { useEffect, useState } from 'react';
import AppHeader from '../components/AppHeader';
import { CAMPUS_VIEW, loadColleagueDirectory, resultsSummary, searchDirectory } from '../lib/directory';
import './RequestHelp.css';
import './SearchLocation.css';

// Story 36: Faculty Staff use the same directory search. `view` supplies the colleague wording.
export default function DirectorySearch({ onBack, view = CAMPUS_VIEW, loadEntries = loadColleagueDirectory }) {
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
          <p className="search__empty" role="status">{load.error}</p>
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
                        <p>Office: {entry.office}</p>
                        {entry.department && <p>{entry.department}</p>}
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
