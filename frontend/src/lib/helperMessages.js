const API_BASE = (import.meta.env?.VITE_API_URL || '').replace(/\/$/, '');

// Story 21 (#314): a request that is completed or cancelled can no longer be messaged.
// The wording matches what the Campus User and the server already show.
export const CLOSED_MESSAGE = 'This request is closed, so messages can no longer be sent.';
export const CLOSED_STATUSES = ['Completed', 'Cancelled'];

export const isClosedRequest = (status) => CLOSED_STATUSES.includes(status);

// Story 21 (#313): Send a message from the assigned helper.
export async function sendHelperMessage(requestId, helperId, text) {
  if (!requestId) {
    return { ok: false, error: 'No help request selected.' };
  }

  if (!helperId) {
    return { ok: false, error: 'Helper account is not configured.' };
  }

  const message = text?.trim();

  if (!message) {
    return { ok: false, error: 'Please enter a message.' };
  }

  if (message.length > 300) {
    return {
      ok: false,
      error: 'Message must be 300 characters or fewer.'
    };
  }

  try {
    const response = await fetch(
      `${API_BASE}/api/help-requests/${encodeURIComponent(requestId)}/messages`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          text: message,
          senderRole: 'helper',
          senderId: helperId
        })
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.success) {
      // The request was closed after this page last checked it.
      if (response.status === 409 && data.message === CLOSED_MESSAGE) {
        return { ok: false, error: CLOSED_MESSAGE, closed: true };
      }

      return {
        ok: false,
        error: data.message || 'Unable to send message.'
      };
    }

    return {
      ok: true,
      message: data.sentMessage,
      successMessage: 'Message sent successfully.'
    };
  } catch {
    return {
      ok: false,
      error: 'Cannot connect to the messaging service.'
    };
  }
}
