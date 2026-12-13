// The helper account this device acts as, until sign-in is built.
// A "helper" value in the page address (for example ?helper=<id>) wins,
// so the test site can switch helpers without a new build.
// Otherwise the VITE_HELPER_ID build setting is used.
export function helperIdFrom(search = '', fallback = '') {
  const fromAddress = new URLSearchParams(search).get('helper');
  const id = (fromAddress || fallback || '').trim();
  return id || undefined;
}

export function currentHelperId() {
  const search = typeof window === 'undefined' ? '' : window.location.search;
  return helperIdFrom(search, import.meta.env?.VITE_HELPER_ID);
}
