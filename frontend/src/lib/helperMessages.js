const API_BASE = (import.meta.env?.VITE_API_URL || '').replace(/\/$/, '');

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
