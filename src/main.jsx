import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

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
  
  // Загружаем после DOMContentLoaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      handleTelegramLoad()
    })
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

// Fallback для обычного веб-режима (если Telegram.WebApp не загрузился)
if (!tgReady && window.location.hostname !== 'localhost') {
  console.warn('Running in web mode without Telegram WebApp SDK')
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)