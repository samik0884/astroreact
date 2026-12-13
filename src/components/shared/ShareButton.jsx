import { useState } from 'react';
import useShareCards from '../hooks/useShareCards';

function ShareButton() {
  const share = useShareCards();

  return (
    <div className="share-button">
      <button 
        onClick={share.share}
        className="share-btn"
      >
        📤 Поделиться картой
      </button>
      
      {/* Контекстное меню */}
      {share.isMenuOpen && (
        <div className="share-menu">
          <button onClick={share.share}>📤 Поделиться</button>
          <button onClick={share.save}>💾 Сохранить</button>
          <button onClick={share.delete}>🗑️ Удалить</button>
        </div>
      )}

      {/* Кнопка открытия меню */}
      <button 
        className="share-toggle"
        onClick={() => share.toggleMenu()}
      >
        ⋮ Меню
      </button>
    </div>
  );
}

export default ShareButton;