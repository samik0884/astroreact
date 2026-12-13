const KEY = 'g_circle';

export function getCircleList() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch (e) {
    return [];
  }
}

export function saveCircleList(list) {
  const raw = JSON.stringify(list);
  localStorage.setItem(KEY, raw);
  const cloud = window.Telegram?.WebApp?.CloudStorage;
  if (cloud && typeof cloud.setItem === 'function') {
    try {
      cloud.setItem(KEY, raw);
    } catch (e) {}
  }
  window.dispatchEvent(new Event('grimoire_circle_updated'));
}

export function syncCircleFromTelegramCloud(onLoaded) {
  const cloud = window.Telegram?.WebApp?.CloudStorage;
  if (!cloud || typeof cloud.getItem !== 'function') return;
  try {
    cloud.getItem(KEY, (err, cloudVal) => {
      if (!err && cloudVal && cloudVal !== '[]') {
        localStorage.setItem(KEY, cloudVal);
        window.dispatchEvent(new Event('grimoire_circle_updated'));
        if (onLoaded) {
          try {
            onLoaded(JSON.parse(cloudVal));
          } catch (e) {}
        }
      }
    });
  } catch (e) {}
}
