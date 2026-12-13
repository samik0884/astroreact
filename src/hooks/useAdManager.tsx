import { useState, useEffect } from 'react';

export default function useAdManagerHook() {
  const [ads, setAds] = useState({
    topAd: null,
    bottomAd: null,
    rewardAd: null,
  });

  // Загружаем рекламу при монтировании
  useEffect(() => {
    loadAds();
  }, []);

  const loadAds = async () => {
    try {
      // В реальном проекте — запрос к API или загрузка из localStorage
      // Здесь имитация: проверяем, есть ли реклама в localStorage
      
      let topAdUrl = localStorage.getItem('ad_top');
      if (!topAdUrl) {
        const randomId = Math.random().toString(36).substring(2);
        topAdUrl = `https://via.placeholder.com/750x414?text=Астрология+Таро`;
        localStorage.setItem('ad_top', topAdUrl);
      }

      let bottomAdUrl = localStorage.getItem('ad_bottom');
      if (!bottomAdUrl) {
        const randomId = Math.random().toString(36).substring(2);
        bottomAdUrl = `https://via.placeholder.com/750x414?text=Магия+Звёзд`;
        localStorage.setItem('ad_bottom', bottomAdUrl);
      }

      setAds({
        topAd: { url: topAdUrl },
        bottomAd: { url: bottomAdUrl },
        rewardAd: null, // Награда за просмотр — пока нет
      });
    } catch (error) {
      console.error('Ошибка загрузки рекламы:', error);
    }
  };

  const showRewardAd = async () => {
    try {
      // В реальном проекте — показ рекламного видео с вознаграждением
      alert('🎁 Вы получили +10 кристаллов!');
      
      // Имитация получения награды
      localStorage.setItem('crystals', (parseInt(localStorage.getItem('crystals') || '0') + 10).toString());
    } catch (error) {
      console.error('Ошибка показа рекламы:', error);
    }
  };

  return ads;
}