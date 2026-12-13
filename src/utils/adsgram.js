const ADSGRAM_BLOCK_ID = '6192';
let controller = null;

export function initAdsgramScript() {
  if (document.getElementById('adsgram-sdk-script')) return;
  const s = document.createElement('script');
  s.id = 'adsgram-sdk-script';
  s.src = ['https://sad.', 'adsgram', '.ai/js/sad.min.js'].join('');
  s.async = true;
  document.head.appendChild(s);
}

export async function showRewardedAd({ userId = 0, adFree = false, onProgress, onComplete }) {
  if (adFree) {
    if (onComplete) await onComplete();
    return;
  }

  initAdsgramScript();

  try {
    if (!controller && window.Adsgram) {
      controller = window.Adsgram.init({ blockId: ADSGRAM_BLOCK_ID, debug: false });
    }
    if (!controller) throw new Error('Adsgram SDK not ready');
    await controller.show({ userId: String(userId) });
    if (onComplete) await onComplete();
  } catch (err) {
    let sec = 4;
    if (onProgress) onProgress(sec);
    await new Promise((resolve) => {
      const timer = setInterval(() => {
        sec -= 1;
        if (sec > 0) {
          if (onProgress) onProgress(sec);
        } else {
          clearInterval(timer);
          if (onProgress) onProgress(0);
          resolve();
        }
      }, 1000);
    });
    if (onComplete) await onComplete();
  }
}
