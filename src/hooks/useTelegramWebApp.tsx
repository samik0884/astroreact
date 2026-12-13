import { useState, useEffect } from 'react';

export default function useTelegramWebApp() {
  const [telegram, setTelegram] = useState(null);
  
  // Проверяем глобальную переменную tgReady из main.jsx/App.jsx
  useEffect(() => {
    if (window.tgReady === true) {
      setTelegram(window.Telegram?.WebApp || null);
    }

    const checkInterval = setInterval(() => {
      if (window.tgReady === true && window.Telegram?.WebApp) {
        clearInterval(checkInterval);
        setTelegram(window.Telegram.WebApp);
      } else if (!window.tgReady && !window.Telegram?.WebApp) {
        // SDK ещё не загрузился — продолжаем проверять
      }
    }, 100);

    return () => {
      clearInterval(checkInterval);
    };
  }, []);

  const tg = telegram;
  
  // Возвращаем безопасную функцию-заглушку вместо false
  // Даже если вызовут как функцию или как объект — ошибки не будет
  return typeof tg === 'boolean' ? () => {} : tg;
}