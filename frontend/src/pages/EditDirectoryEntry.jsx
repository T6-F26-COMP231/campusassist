import { useEffect, useState } from 'react';
import AppHeader from '../components/AppHeader';
import { loadDirectory } from '../lib/directory';
import { EMPTY_LOCATION_MESSAGE, saveEntryLocation } from '../lib/directoryEntry';
import './RequestHelp.css';
import './SearchLocation.css';

// Story 30: administrators select a directory entry and update its office location.
export default function EditDirectoryEntry({ onBack, loadEntries = loadDirectory, saveLocation = saveEntryLocation }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [office, setOffice] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    loadEntries().then((result) => {
      if (!active) return;
      setEntries(result.ok ? result.entries : []);
      setLoadError(result.ok ? '' : result.error);
      setLoading(false);
    }).catch(() => {
      if (active) { setLoadError('Could not connect to the server. Please try again.'); setLoading(false); }
    });
    return () => { active = false; };
  }, [loadEntries, attempt]);

  const select = (id) => {
    const entry = entries.find((item) => item.id === id);
    setSelectedId(id);
    setOffice(entry?.office || '');
    setError('');
    setMessage('');
  };

  const save = async (event) => {
    event.preventDefault();
    if (saving) return;
    if (!office.trim()) { setError(EMPTY_LOCATION_MESSAGE); setMessage(''); return; }
    setSaving(true);
    setError(''); setMessage('');
    try {
      const result = await saveLocation(selectedId, office);
      if (!result.ok) { setError(result.error); return; }
      setEntries((previous) => previous.map((item) => item.id === selectedId ? result.entry : item));
      setOffice(result.entry.office);
      setMessage(`${result.entry.name}'s office was updated to ${result.entry.office}.`);
    } catch {
      setError('Unable to update directory entry.');
    } finally { setSaving(false); }
  };

  return (
    <div className="screen">
      <AppHeader subtitle="Administrator" onBack={onBack} />
      <main className="content">
        <h2 className="page-title">Edit Directory Entry</h2>
        <p>Choose a faculty member, update their office, and save the change.</p>
        {loading ? <p role="status">Loading the directory...</p> : loadError ? (
          <div><p role="alert">{loadError}</p>
            <button type="button" className="btn btn--secondary" onClick={() => { setLoading(true); setAttempt((value) => value + 1); }}>Try again</button>
          </div>
        ) : entries.length === 0 ? <p role="status">No directory entries are available.</p> : (
          <form className="search__form" onSubmit={save}>
            <label htmlFor="edit-directory-person">Faculty member</label>
            <select id="edit-directory-person" value={selectedId} onChange={(event) => select(event.target.value)} required>
              <option value="">Choose a faculty member</option>
              {entries.map((entry) => <option key={entry.id} value={entry.id}>{entry.name} — {entry.office}</option>)}
            </select>
            {selectedId && <>
              <label htmlFor="edit-directory-office">Office location (required)</label>
              <input id="edit-directory-office" value={office} onChange={(event) => { setOffice(event.target.value); setError(''); setMessage(''); }} required />
              <button type="submit" className="btn btn--primary" disabled={saving || !office.trim()}>{saving ? 'Saving...' : 'Save changes'}</button>
            </>}
            {error && <p role="alert">{error}</p>}
            {message && <p role="status">{message}</p>}
          </form>
        )}
      </main>
    </div>
  );
}
