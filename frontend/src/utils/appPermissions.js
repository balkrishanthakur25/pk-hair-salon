/**
 * Centralized browser & PWA permission helper for PK Hair Salon.
 * Safely checks and requests all usable permissions without throwing on unsupported browsers.
 */

export async function getPermissionsStatus() {
  const status = {
    notifications: 'unsupported',
    location: 'prompt',
    camera: 'prompt',
    storage: 'unsupported',
    vibration: typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function' ? 'supported' : 'unsupported',
    clipboard: typeof navigator !== 'undefined' && Boolean(navigator.clipboard) ? 'supported' : 'unsupported',
  };

  if (typeof window !== 'undefined' && 'Notification' in window) {
    status.notifications = Notification.permission;
  }

  if (typeof navigator !== 'undefined' && navigator.permissions?.query) {
    const queries = [
      ['location', 'geolocation'],
      ['camera', 'camera'],
    ];
    await Promise.all(
      queries.map(async ([key, name]) => {
        try {
          const res = await navigator.permissions.query({ name });
          status[key] = res.state;
        } catch {
          // Some browsers (e.g. Safari) do not support querying camera/geolocation
        }
      })
    );
  }

  if (typeof navigator !== 'undefined' && navigator.storage?.persisted) {
    try {
      const persisted = await navigator.storage.persisted();
      status.storage = persisted ? 'granted' : 'prompt';
    } catch {
      status.storage = 'unsupported';
    }
  }

  return status;
}

export async function requestNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission || 'denied';
  }
}

export function requestLocationPermission() {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return Promise.resolve('unsupported');
  }
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      () => resolve('granted'),
      (err) => resolve(err?.code === 1 ? 'denied' : 'prompt'),
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 60000 }
    );
  });
}

export async function requestCameraPermission() {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    return 'unsupported';
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    stream.getTracks().forEach((track) => track.stop());
    return 'granted';
  } catch {
    return 'denied';
  }
}

export async function requestStoragePersistence() {
  if (typeof navigator === 'undefined' || !navigator.storage?.persist) {
    return 'unsupported';
  }
  try {
    const granted = await navigator.storage.persist();
    return granted ? 'granted' : 'prompt';
  } catch {
    return 'unsupported';
  }
}

export async function requestAllAppPermissions() {
  const notifications = await requestNotificationPermission();
  const storage = await requestStoragePersistence();
  const location = await requestLocationPermission();
  const camera = await requestCameraPermission();

  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate([80, 40, 80]);
    } catch {
      // ignore vibration block
    }
  }

  try {
    localStorage.setItem('pk_permissions_prompted', 'true');
  } catch {
    // ignore storage errors
  }

  const latest = await getPermissionsStatus();
  return {
    ...latest,
    notifications: notifications || latest.notifications,
    storage: storage || latest.storage,
    location: location || latest.location,
    camera: camera || latest.camera,
  };
}
