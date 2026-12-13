import { useState, useCallback } from 'react';

export default function useShareCards() {
  const [savedCard, setSavedCard] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Загружаем сохранённую карту при монтировании
  useEffect(() => {
    const saved = localStorage.getItem('shared_card');
    if (saved) {
      try {
        setSavedCard(JSON.parse(saved));
      } catch (e) {
        console.error('Ошибка загрузки карты:', e);
      }
    }
  }, []);

  // Сохранение карты
  const save = useCallback(() => {
    if (!savedCard) return;
    
    try {
      localStorage.setItem('shared_card', JSON.stringify(savedCard));
      alert('Карта сохранена!');
    } catch (e) {
      console.error('Ошибка сохранения:', e);
      alert('Не удалось сохранить карту. Проверьте хранилище.');
    }
  }, [savedCard]);

  // Удаление карты
  const removeCard = useCallback(() => {
    if (!savedCard) return;
    
    try {
      localStorage.removeItem('shared_card');
      setSavedCard(null);
      alert('Карта удалена');
    } catch (e) {
      console.error('Ошибка удаления:', e);
      alert('Не удалось удалить карту.');
    }
  }, [savedCard]);

  // Деление карты через Telegram share API
  const share = useCallback(async () => {
    if (!savedCard) return;

    try {
      // Формируем ссылку для деления
      const url = `https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=🔮 ${savedCard.title}`;
      
      await window.Telegram.WebApp.openTelegramLink(url);
      
      alert('Открыто в Telegram!');
    } catch (e) {
      console.error('Ошибка деления:', e);
      // Фоллбэк — стандартный share API
      if (navigator.share) {
        await navigator.share({
          title: savedCard.title,
          url: window.location.href,
        });
      } else {
        alert('Не удалось поделиться картой');
      }
    }
  }, [savedCard]);

  const toggleMenu = useCallback(() => {
    setIsMenuOpen(prev => !prev);
  }, []);

  return {
    savedCard,
    isMenuOpen,
    save,
    removeCard,
    share,
    toggleMenu,
  };
}