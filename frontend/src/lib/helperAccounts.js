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

// Stands in until the form is connected to the backend (#256). It never reports success,
// so the screen cannot say an account was added when nothing was saved.
export async function saveHelperAccount() {
  return { ok: false, error: NOT_CONNECTED_MESSAGE };
}
