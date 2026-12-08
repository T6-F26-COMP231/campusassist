export function browserNotificationsSupported() {
  return typeof window !== 'undefined' &&
    'Notification' in window &&
    window.isSecureContext;
}

// Call this from a helper's button click.
// Browsers generally require user interaction to request permission.
export async function requestBrowserNotificationPermission() {
  if (!browserNotificationsSupported()) {
    return { ok: false, error: 'Browser notifications require localhost or HTTPS in a supported browser.' };
  }

  if (Notification.permission === 'granted') {
    return { ok: true };
  }

  if (Notification.permission === 'denied') {
    return { ok: false, error: 'Notifications are blocked in your browser settings.' };
  }

  const permission = await Notification.requestPermission();

  return permission === 'granted'
    ? { ok: true }
    : { ok: false, error: 'Notification permission was not granted.' };
}

export function showCancellationBrowserNotification(request) {
  if (!browserNotificationsSupported() ||
      Notification.permission !== 'granted') {
    return false;
  }

  try {
    new Notification('CampusAssist: Help Request Cancelled', {
      body: `The Campus User cancelled the request at ${request.location || 'your assigned location'}. You no longer need to go there.`,
      tag: `campusassist-cancel-${request.id}`,
    });
    return true;
  } catch {
    return false;
  }
}
