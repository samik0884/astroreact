import { useEffect, useState } from 'react';
import useAdManagerHook from '../hooks/useAdManager';

function AdWrapper() {
  const adManager = useAdManagerHook();

  // Загружаем рекламу при монтировании
  useEffect(() => {
    if (adManager) {
      adManager.loadAds();
    }
  }, [adManager]);

  return (
    <div className="ad-wrapper">
      {/* Рекламные слоты */}
      <div className="ad-slot ad-top">
        <span className="ad-label">Реклама</span>
        <div className="ad-content">
          {adManager?.ads?.topAd && (
            <img 
              src={adManager.ads.topAd.url} 
              alt="Top ad"
              className="ad-image"
            />
          )}
        </div>
      </div>

      <div className="ad-slot ad-bottom">
        <span className="ad-label">Реклама</span>
        <div className="ad-content">
          {adManager?.ads?.bottomAd && (
            <img 
              src={adManager.ads.bottomAd.url} 
              alt="Bottom ad"
              className="ad-image"
            />
          )}
        </div>
      </div>

      {/* Визуальный разделитель */}
      <div className="ad-divider">
        <span className="ad-text">🔮 Астрология — это магия</span>
      </div>
    </div>
  );
}

export default AdWrapper;