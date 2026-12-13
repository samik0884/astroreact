import { useState, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import './App.css';

// Telegram WebApp SDK через CDN (не требует npm)
let telegramScript = null
let tgReady = false

(function() {
  // Проверяем, есть ли уже Telegram.WebApp
  if (window.Telegram && window.Telegram.WebApp) {
    tgReady = true
    console.log('Telegram WebApp SDK already loaded')
    return
  }

  telegramScript = document.createElement('script')
  telegramScript.src = 'https://telegram.org/js/telegram-web-app.js'
  telegramScript.async = true
  
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => handleTelegramLoad())
  } else {
    handleTelegramLoad()
  }

  function handleTelegramLoad() {
    telegramScript.onload = function() {
      // Проверяем, загрузился ли SDK
      if (window.Telegram && window.Telegram.WebApp) {
        tgReady = true
        console.log('Telegram WebApp SDK loaded successfully')
        
        try {
          const tg = window.Telegram.WebApp
          
          // Инициализация и расширение на весь экран
          tg.ready()
          tg.expand()
          
          console.log('Telegram WebApp expanded to full screen')
        } catch (error) {
          console.error('Error initializing Telegram WebApp:', error)
          tgReady = false
        }
      } else {
        // SDK не загрузился — ошибка CORS или другой сбой
        console.warn('Telegram WebApp SDK failed to load, falling back to web mode')
        tgReady = false
      }
    }

    telegramScript.onerror = function() {
      console.error('Failed to load Telegram WebApp SDK:', telegramScript)
      tgReady = false
    }

    document.head.appendChild(telegramScript)
  }
})()

// --- Хуки ---
import useTelegramWebApp from './hooks/useTelegramWebApp';

// --- Компоненты экранов ---
import HelpKeeperScreen from './screens/HelpKeeperScreen';
import MyDayScreen from './screens/MyDayScreen';
import DestinyScreen from './screens/DestinyScreen';
import RelationshipsScreen from './screens/RelationshipsScreen';
import SignScreen from './screens/SignScreen';
import ArtifactWorkshopScreen from './screens/ArtifactWorkshopScreen';
import ProfileScreen from './screens/ProfileScreen';

// --- Общие компоненты ---
import BottomNav from './components/shared/BottomNav';

function App() {
  const telegram = useTelegramWebApp();
  const location = useLocation();
  
  // Telegram WebApp init — только если SDK загрузился
  useEffect(() => {
    if (tgReady) {
      try {
        const tg = window.Telegram.WebApp
        
        // Показываем баннер-мостик в обычном браузере
        if (!window.Telegram.WebApp && window.location.hostname !== 'vercel.app') {
          const bridgeBanner = document.createElement('div');
          bridgeBanner.id = 'web-tg-banner';
          bridgeBanner.className = 'tg-bridge-banner';
          bridgeBanner.innerHTML = `
            <a href="https://t.me/yznaigoroskop_bot?start=pinterest" target="_blank" rel="noopener noreferrer">
              📱 Открыть в Telegram — получить доступ ко всем функциям
            </a>
            <span class="tg-bridge-text">и подписаться на канал</span>
          `;
          document.body.appendChild(bridgeBanner);
        }
        
        tg.expand();
      } catch (error) {
        console.error('Error in Telegram WebApp init:', error)
      }
    }
  }, [tgReady]);

  // Определяем, в каком режиме сейчас приложение
  const isFullMode = location.pathname !== '/help-keeper';
  
  return (
    <div className="app">
      {/* Telegram WebApp header */}
      {telegram && !isFullMode && (
        <header className="tg-header">
          <h1>{telegram.headerTitle || 'Книга Теней'}</h1>
          <p className="tg-subtitle">{telegram.headerColor?.toString()}</p>
        </header>
      )}

      {/* Main content */}
      <div className="app-content">
        <Routes>
          {/* Шаг 2: Экран «Помощь Хранителя Книги» — Bento-сетка */}
          <Route path="/help-keeper" element={<HelpKeeperScreen />} />
          
          {/* Шаг 3: Полный режим с навигацией */}
          <Route path="/" element={isFullMode ? <MyDayScreen /> : null} />
          <Route path="/destiny" element={isFullMode ? <DestinyScreen /> : null} />
          <Route path="/relationships" element={isFullMode ? <RelationshipsScreen /> : null} />
          <Route path="/sign" element={isFullMode ? <SignScreen /> : null} />
          <Route path="/artifact-workshop" element={isFullMode ? <ArtifactWorkshopScreen /> : null} />
          <Route path="/profile" element={isFullMode ? <ProfileScreen /> : null} />
        </Routes>

        {/* Нижняя навигация — только в полном режиме */}
        {isFullMode && (
          <BottomNav user={telegram?.initDataUnsafe?.user?.id} />
        )}
      </div>

      {/* Баннер-мостик для обычного браузера */}
      {telegram && !window.Telegram.WebApp && window.location.hostname !== 'vercel.app' && (
        <div className="tg-bridge-banner">
          <a href="https://t.me/yznaigoroskop_bot?start=pinterest" target="_blank" rel="noopener noreferrer">
            📱 Открыть в Telegram — получить доступ ко всем функциям
          </a>
          <span className="tg-bridge-text">и подписаться на канал</span>
        </div>
      )}
    </div>
  );
}

export default App;