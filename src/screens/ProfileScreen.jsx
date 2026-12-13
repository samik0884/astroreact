import { useState, useEffect } from 'react';
import './ProfileScreen.css';

export default function ProfileScreen() {
  const [user, setUser] = useState(null);
  const [balance, setBalance] = useState(0);
  const [streakDays, setStreakDays] = useState(0);
  const [vipStatus, setVipStatus] = useState(false);
  const [autoFullMode, setAutoFullMode] = useState(true);

  // Состояния загрузки
  const [loadingProfile, setLoadingProfile] = useState(true);

  // Загружаем профиль пользователя
  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await fetch('/api/v1/user/profile');
      
      if (!response.ok) throw new Error('Ошибка загрузки профиля');
      
      const data = await response.json();
      setUser(data.user);
      setBalance(data.balance || 0);
      setStreakDays(data.streak_days || 0);
      setVipStatus(data.vip_status || false);
    } catch (error) {
      console.error('Ошибка загрузки профиля:', error);
    } finally {
      setLoadingProfile(false);
    }
  };

  const toggleAutoFullMode = () => {
    setAutoFullMode(!autoFullMode);
    
    // Сохраняем в localStorage для будущего использования
    localStorage.setItem('auto_full_mode', autoFullMode.toString());
  };

  return (
    <div className="profile-screen">
      <h2>👤 Профиль</h2>
      
      {/* Информация о пользователе */}
      <section className="profile-section">
        <h3>Информация</h3>
        
        {user && (
          <>
            <p><strong>ID Telegram:</strong></p>
            <div className="id-display">{user.id}</div>
            
            <p><strong>Баланс кристаллов:</strong></p>
            <div className="balance-display">{balance} 💎</div>
          </>
        )}

        {!user && !loadingProfile && (
          <p>Загрузка профиля...</p>
        )}
      </section>

      {/* Стрейк */}
      <section className="profile-section">
        <h3>Стрейк</h3>
        
        {streakDays > 0 && (
          <>
            <div className="streak-display">{streakDays} дней</div>
            <p>{streakDays === 30 ? '🎉 Вы — VIP!' : ''}</p>
          </>
        )}

        {!streakDays && !loadingProfile && (
          <p>Загрузка стрейка...</p>
        )}
      </section>

      {/* Настройки */}
      <section className="profile-section">
        <h3>Настройки</h3>
        
        <label className="toggle-label">
          <input 
            type="checkbox" 
            checked={autoFullMode}
            onChange={toggleAutoFullMode}
          />
          <span className="toggle-slider"></span>
          <span>Сразу открывать полный режим</span>
        </label>

        {vipStatus && (
          <div className="vip-badge">👑 VIP-статус активен</div>
        )}
      </section>
    </div>
  );
}