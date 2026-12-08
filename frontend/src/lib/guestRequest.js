// Story 34: a Visitor asks for in-person help without an account.
// The request is saved by the same route as any other help request, with no user attached.
export const ASSISTANCE_TYPES = [
  { value: 'standard', label: 'Standard Guiding', hint: 'A volunteer walks with you to your destination' },
  { value: 'mobility', label: 'Mobility Assistance', hint: 'Accessible routes and physical support' },
  { value: 'other', label: 'Other', hint: 'Describe what you need above' },
];

export const LOCATION_REQUIRED_MESSAGE = 'Enter your location.';
export const SEND_FAILED_MESSAGE = 'Unable to send help request.';

const clean = (value) => (typeof value === 'string' ? value.trim() : '');

// Returns the request to send, or a message when the location is missing.
export function buildGuestRequest({ location, description, type } = {}) {
  const currentLocation = clean(location);
  if (!currentLocation) return { ok: false, error: LOCATION_REQUIRED_MESSAGE };

  const assistanceType = (ASSISTANCE_TYPES.find((option) => option.value === type) ?? ASSISTANCE_TYPES[0]).label;
  return {
    ok: true,
    request: { currentLocation, description: clean(description), assistanceType },
  };
}

const API_BASE = (import.meta.env?.VITE_API_URL ?? '').replace(/\/$/, '');

// Sends the request. Resolves to { ok: true, requestId } or { ok: false, error }.
export async function sendGuestRequest(request) {
  try {
    const response = await fetch(`${API_BASE}/api/help-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.success) {
      return { ok: false, error: data.message || SEND_FAILED_MESSAGE };
    }

    const requestId = data.request?._id;
    if (!requestId) return { ok: false, error: 'Request saved, but no request ID was returned.' };
    return { ok: true, requestId };
  } catch {
    return { ok: false, error: SEND_FAILED_MESSAGE };
  }
}
