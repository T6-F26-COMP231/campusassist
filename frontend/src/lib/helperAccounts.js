// Story 28: the form an Administrator fills in to add a helper account.
export const NAME_REQUIRED_MESSAGE = "Enter the helper's name.";
export const EMAIL_REQUIRED_MESSAGE = "Enter the helper's email.";
export const EMAIL_INVALID_MESSAGE = 'Enter an email like name@example.com.';
export const NOT_CONNECTED_MESSAGE =
  'The helper account was not saved. Saving helper accounts is not available yet.';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const clean = (value) => (typeof value === 'string' ? value.trim() : '');

// Returns the account to save, or a message for each field that needs fixing.
export function buildHelperAccount({ name, email } = {}) {
  const account = { name: clean(name), email: clean(email).toLowerCase() };
  const errors = {};

  if (!account.name) errors.name = NAME_REQUIRED_MESSAGE;

  if (!account.email) errors.email = EMAIL_REQUIRED_MESSAGE;
  else if (!EMAIL_PATTERN.test(account.email)) errors.email = EMAIL_INVALID_MESSAGE;

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, account };
}

const API_BASE_URL = (
  import.meta.env?.VITE_API_URL || 'http://localhost:5000'
).replace(/\/$/, '');

// Story 28 (#256): Save the helper account through the backend.
export async function saveHelperAccount(account) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/helpers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(account)
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      return {
        ok: false,
        error: data.message || 'Unable to create helper account.'
      };
    }

    return {
      ok: true,
      account: data.helper
    };
  } catch (error) {
    return {
      ok: false,
      error: 'Unable to connect to the backend. Please try again.'
    };
  }
}
