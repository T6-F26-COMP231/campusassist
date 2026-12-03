import { useRef, useState } from 'react';
import AppHeader from '../components/AppHeader';
import { NOT_ASSIGNED_TEXT, assignedHelperName, buildBooking, saveBooking } from '../lib/bookings';
import './RequestHelp.css';
import './ReportBarrier.css';
import './BookHelper.css';

// Story 39: the Campus User books a helper for a future date and time.
// onBook saves the booking and resolves to { ok: true, booking } or { ok: false, error }.
export default function BookHelper({ onBack, onBook = saveBooking, onSaved }) {
  const [meetingPlace, setMeetingPlace] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({});
  const [booked, setBooked] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const summary = useRef(null);

  const submit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const result = buildBooking({ meetingPlace, date, time, description });
    setSubmitError('');

    if (!result.ok) {
      setErrors(result.errors);
      // Move to the problem list so a screen reader announces it.
      setTimeout(() => summary.current?.focus(), 0);
      return;
    }

    setErrors({});
    setSubmitting(true);
    const saved = await onBook(result.booking);
    setSubmitting(false);

    // The confirmation shows the booking the server saved, including its assigned helper.
    if (saved.ok) {
      const savedBooking = saved.booking && typeof saved.booking === 'object' ? saved.booking : {};
      const booking = {
        ...result.booking,
        ...savedBooking,
        id: savedBooking.id || savedBooking._id,
      };
      setBooked(booking);
      onSaved?.(booking);
    } else setSubmitError(saved.error);
  };

  if (booked) {
    return (
      <div className="screen">
        <AppHeader subtitle="Book a Helper" onBack={onBack} />
        <main className="content success">
          <div className="success__check" aria-hidden="true">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </div>
          <h2>Booking saved</h2>
          <p>Your helper booking was saved.</p>
          <dl className="request-details barrier__summary">
            <div><dt>Date</dt><dd>{booked.date}</dd></div>
            <div><dt>Time</dt><dd>{booked.time}</dd></div>
            <div><dt>Meeting place</dt><dd>{booked.meetingPlace}</dd></div>
            <div><dt>Assigned helper</dt><dd>{assignedHelperName(booked) || NOT_ASSIGNED_TEXT}</dd></div>
            {booked.description && <div><dt>Details</dt><dd>{booked.description}</dd></div>}
          </dl>
          <button className="btn btn--secondary" onClick={onBack}>
            Back to home
          </button>
        </main>
      </div>
    );
  }

  const problems = Object.entries(errors);
  const describedBy = (field) => (errors[field] ? `booking-${field}-error` : undefined);
  const fieldError = (field) =>
    errors[field] && <p id={`booking-${field}-error`} className="barrier__error">{errors[field]}</p>;

  return (
    <div className="screen">
      <AppHeader subtitle="Book a Helper" onBack={onBack} />

      <form className="content" onSubmit={submit} noValidate>
        <h2 className="page-title">Book a Helper</h2>
        <p className="barrier__intro">
          Arrange in-person help for a later date and time, such as an exam or your first class.
        </p>

        {problems.length > 0 && (
          <div className="notice notice--error barrier__problems" role="alert" tabIndex={-1} ref={summary}>
            <span className="notice__icon" aria-hidden="true">!</span>
            <div>
              <strong>Please fix {problems.length === 1 ? 'this' : 'these'} before booking:</strong>
              <ul>
                {problems.map(([field, message]) => (
                  <li key={field}>{message}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="field">
          <label htmlFor="booking-place">
            Meeting place <span className="barrier__required">(required)</span>
          </label>
          <input
            id="booking-place"
            type="text"
            value={meetingPlace}
            placeholder="e.g. B Block entrance"
            autoComplete="off"
            onChange={(e) => setMeetingPlace(e.target.value)}
            aria-invalid={Boolean(errors.meetingPlace)}
            aria-describedby={describedBy('meetingPlace')}
          />
          {fieldError('meetingPlace')}
        </div>

        <div className="field">
          <label htmlFor="booking-date">
            Date <span className="barrier__required">(required)</span>
          </label>
          <input
            id="booking-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-invalid={Boolean(errors.date)}
            aria-describedby={describedBy('date')}
          />
          {fieldError('date')}
        </div>

        <div className="field">
          <label htmlFor="booking-time">
            Time <span className="barrier__required">(required)</span>
          </label>
          <input
            id="booking-time"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            aria-invalid={Boolean(errors.time)}
            aria-describedby={describedBy('time')}
          />
          {fieldError('time')}
        </div>

        <div className="field">
          <label htmlFor="booking-description">Details (optional)</label>
          <textarea
            id="booking-description"
            rows={4}
            value={description}
            placeholder="e.g. Exam in room B101, need help getting there"
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {submitError && (
          <div className="notice notice--error" role="alert">
            {submitError}
          </div>
        )}

        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? 'Booking...' : 'Book helper'}
        </button>
      </form>
    </div>
  );
}
