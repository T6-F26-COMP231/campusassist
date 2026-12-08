import { useState } from 'react';
import './MessageHelper.css';

const MAX_LENGTH = 300;

// Story 21 (#312, #313): Helper message input and sending.
export default function HelperMessageBox({
  requestId,
  disabled = false,
  onSend
}) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (disabled || sending) return;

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
          disabled={disabled || sending}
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
          disabled={disabled || sending || !text.trim()}
        >
          {sending ? 'Sending...' : 'Send Message'}
        </button>
      </form>
    </section>
  );
}
