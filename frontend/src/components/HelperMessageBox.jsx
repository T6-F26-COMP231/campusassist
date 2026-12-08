import { useState } from 'react';
import { CLOSED_MESSAGE } from '../lib/helperMessages';
import './MessageHelper.css';

const MAX_LENGTH = 300;

// Story 21 (#312, #313): Helper message input and sending.
// Story 21 (#314): when the request is closed, the box says so and no message can be written.
export default function HelperMessageBox({
  requestId,
  disabled = false,
  closed = false,
  onSend
}) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [sending, setSending] = useState(false);
  const [closedByServer, setClosedByServer] = useState(false);

  const isClosed = closed || closedByServer;
  const locked = disabled || isClosed;

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (locked || sending) return;

    const trimmed = text.trim();

    if (!trimmed) {
      setError('Please enter a message.');
      return;
    }

    if (trimmed.length > MAX_LENGTH) {
      setError('Message must be 300 characters or fewer.');
      return;
    }

    if (!onSend) {
      setError('Message sending is unavailable.');
      return;
    }

    setError('');
    setSuccess('');
    setSending(true);

    try {
      const result = await onSend(trimmed, requestId);

      if (result?.ok) {
        setText('');
        setSuccess('Message sent successfully.');
      } else if (result?.closed) {
        // The request was closed after the page last checked it. The draft stays in the box.
        setClosedByServer(true);
        setError('');
      } else {
        setError(result?.error || 'Unable to send message.');
      }
    } catch {
      setError('Unable to send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="msg" aria-labelledby="helper-message-title">
      <h3 id="helper-message-title" className="msg__title">
        Message the Campus User
      </h3>

      {isClosed && (
        <p className="msg__note" id="helper-message-closed" role="status">
          {CLOSED_MESSAGE}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <label htmlFor="helper-message-input">
          Your message
        </label>

        <textarea
          id="helper-message-input"
          className="msg__input"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setError('');
            setSuccess('');
          }}
          maxLength={MAX_LENGTH}
          placeholder="e.g. I am near the main entrance. Where should we meet?"
          disabled={locked || sending}
          aria-describedby={isClosed ? 'helper-message-closed' : undefined}
          rows={3}
        />

        <p>{text.length} / {MAX_LENGTH} characters</p>

        {error && (
          <p className="msg__error" role="alert">
            {error}
          </p>
        )}

        {success && (
          <p className="notice notice--success" role="status">
            {success}
          </p>
        )}

        <button
          type="submit"
          className="btn btn--primary"
          disabled={locked || sending || !text.trim()}
        >
          {sending ? 'Sending...' : 'Send Message'}
        </button>
      </form>
    </section>
  );
}
