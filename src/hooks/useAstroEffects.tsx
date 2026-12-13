import { useState, useEffect, useCallback } from 'react';

export default function useAstroEffects() {
  const [lunarPhase, setLunarPhase] = useState(null);
  const [starburstActive, setStarburstActive] = useState(false);
  const [gemFountainActive, setGemFountainActive] = useState(false);
  const [meteorCount, setMeteorCount] = useState(0);

  // --- Живая фаза Луны ---
  useEffect(() => {
    updateLunarPhase();
    
    // Обновляем каждые 5 минут (для производительности)
    const interval = setInterval(updateLunarPhase, 300000);
    return () => clearInterval(interval);
  }, []);

  const updateLunarPhase = async () => {
    try {
      const now = new Date();
      
      // Запрос к API для получения фазы Луны
      const response = await fetch('/api/v1/lunar-phase');
      if (!response.ok) throw new Error('Ошибка загрузки фазы Луны');
      
      const data = await response.json();
      setLunarPhase(data);
    } catch (error) {
      console.error('Ошибка обновления фазы Луны:', error);
    }
  };

  // --- Звёздный салют ---
  const launchAstroStarburst = useCallback(() => {
    setStarburstActive(true);
    
    setTimeout(() => {
      setMeteorCount(prev => prev + 10);
      
      setTimeout(() => {
        setStarburstActive(false);
        setMeteorCount(0);
      }, 3000);
    }, 500);
  }, []);

  // --- Фонтан кристаллов ---
  const launchGemFountain = useCallback(() => {
    setGemFountainActive(true);
    
    setTimeout(() => {
      setGemFountainActive(false);
    }, 2000);
  }, []);

  return {
    lunarPhase,
    starburstActive,
    gemFountainActive,
    meteorCount,
    launchAstroStarburst,
    launchGemFountain,
  };
}