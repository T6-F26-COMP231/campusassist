import { useState } from 'react';
import AppHeader from '../components/AppHeader';
import { ASSISTANCE_TYPES, buildGuestRequest, sendGuestRequest } from '../lib/guestRequest';
import './RequestHelp.css';

// Story 34: a Visitor asks for in-person help without an account.
// onSend resolves to { ok: true, requestId } or { ok: false, error }.
export default function GuestRequest({ onBack, onSend = sendGuestRequest, onCreated, onViewStatus }) {
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('standard');
  const [touched, setTouched] = useState(false);
  const [sentId, setSentId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const missingLocation = location.trim() === '';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setTouched(true);
    if (submitting) return;

    const built = buildGuestRequest({ location, description, type });
    if (!built.ok) return;

    setSubmitting(true);
    setError('');
    const result = await onSend(built.request);
    setSubmitting(false);

    if (result.ok) {
      setSentId(result.requestId);
      onCreated?.(result.requestId);
    } else {
      setError(result.error);
    }
  };

  if (sentId) {
    return (
      <div className="screen">
        <AppHeader subtitle="Request Help" onBack={onBack} />
        <main className="content success">
          <div className="success__check" aria-hidden="true">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </div>
          <h2>Help Request Submitted Successfully</h2>
          <p>
            Your request from <strong>{location.trim()}</strong> has been
            submitted successfully. A campus volunteer can now
            review your request.
          </p>
          <button className="btn btn--primary" onClick={() => onViewStatus?.(sentId)}>
            View Request Status
          </button>
          <button className="btn btn--secondary" onClick={onBack}>
            Back to home
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="screen">
      <AppHeader subtitle="Request Help" onBack={onBack} />

      <form className="content" onSubmit={handleSubmit} noValidate>
        <h2 className="page-title">Request Help as a Guest</h2>
        <p>You do not need an account to ask for a volunteer to guide you.</p>

        <div className="field">
          <label htmlFor="guest-location">Your Location</label>
          <input
            id="guest-location"
            type="text"
            value={location}
            placeholder="e.g. A Block, First Floor (A1)"
            onChange={(event) => setLocation(event.target.value)}
            onBlur={() => setTouched(true)}
            aria-invalid={touched && missingLocation}
            aria-describedby="guest-location-note"
          />
        </div>

        <div className="field">
          <label htmlFor="guest-description">Destination / Description</label>
          <textarea
            id="guest-description"
            rows={4}
            value={description}
            placeholder="e.g. Lost near room B101, need help walking to Block C"
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>

        <fieldset className="field">
          <legend>Select Assistance Type</legend>
          <div className="options">
            {ASSISTANCE_TYPES.map((option) => (
              <label key={option.value} className={`option ${type === option.value ? 'option--selected' : ''}`}>
                <input
                  type="radio"
                  name="guest-assistance"
                  value={option.value}
                  checked={type === option.value}
                  onChange={() => setType(option.value)}
                />
                <span className="option__radio" aria-hidden="true" />
                <span className="option__text">
                  <strong>{option.label}</strong>
                  <small>{option.hint}</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div
          id="guest-location-note"
          className={`notice ${touched && missingLocation ? 'notice--error' : ''}`}
        >
          <span className="notice__icon" aria-hidden="true">!</span>
          A request without a location cannot be sent.
        </div>

        {error && (
          <div className="notice notice--error" role="alert">
            {error}
          </div>
        )}

        <button type="submit" className="btn btn--primary" disabled={missingLocation || submitting}>
          {submitting ? 'Sending...' : 'Send Help Request'}
        </button>
      </form>
    </div>
  );
}
