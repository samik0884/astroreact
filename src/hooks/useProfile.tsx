import { useState, useEffect } from 'react';

export default function useProfile() {
  const [user, setUser] = useState(null);
  const [balance, setBalance] = useState(0);
  const [streakDays, setStreakDays] = useState(0);
  const [vipStatus, setVipStatus] = useState(false);

  // Загружаем профиль пользователя
  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      // В реальном проекте — запрос к API
      const response = await fetch('/api/v1/user/profile');
      
      if (!response.ok) throw new Error('Ошибка загрузки профиля');
      
      const data = await response.json();
      setUser(data.user);
      setBalance(data.balance || 0);
      setStreakDays(data.streak_days || 0);
      setVipStatus(data.vip_status || false);
    } catch (error) {
      console.error('Ошибка загрузки профиля:', error);
    }
  };

  const addCrystals = async (amount: number) => {
    try {
      const response = await fetch('/api/v1/user/crystals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount }),
      });

      if (!response.ok) throw new Error('Ошибка пополнения');
      
      const data = await response.json();
      setBalance(data.balance);
    } catch (error) {
      console.error('Ошибка пополнения:', error);
      alert('Не удалось пополнить баланс');
    }
  };

  return {
    user,
    balance,
    streakDays,
    vipStatus,
    addCrystals,
  };
}