import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// Telegram WebApp SDK через CDN (не требует npm)
(function() {
  let telegramScript = document.createElement('script');
  telegramScript.src = 'https://telegram.org/js/telegram-web-app.js';
  telegramScript.async = true;
  
  // Загружаем после DOMContentLoaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      telegramScript.onload();
      window.tgReady = true; // Сообщаем хуку, что SDK загружен
    });
  } else {
    telegramScript.onload();
    window.tgReady = true;
  }
  
  document.head.appendChild(telegramScript);
})();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);