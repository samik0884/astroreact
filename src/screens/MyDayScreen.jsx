import { useState, useEffect } from 'react';
import './MyDayScreen.css';

// --- Заглушки для тестирования без реального бэкенда ---
const mockHoroscope = {
  sign: 'Близнецы',
  text: 'Сегодня день перемен и новых возможностей. Успехи в делах, которые вы давно откладывали.'
};

const mockLunarDay = {
  name: 'Лунный день 12 (Водолей)',
  text: 'Отличный день для начала новых проектов и поиска нестандартных решений.'
};

const mockBiometrics = {
  physical: '<h4>Физический</h4><div class="value">87%</div>',
  emotional: '<h4>Эмоциональный</h4><div class="value">65%</div>',
  intellectual: '<h4>Интеллектуальный</h4><div class="value">92%</div>'
};

function MyDayScreen() {
  const [horoscope, setHoroscope] = useState(null);
  const [lunarDay, setLunarDay] = useState(null);
  const [biometrics, setBiometrics] = useState(null);
  
  // Состояния загрузки
  const [loadingHoroscope, setLoadingHoroscope] = useState(true);
  const [loadingLunarDay, setLoadingLunarDay] = useState(true);
  const [loadingBiometrics, setLoadingBiometrics] = useState(true);

  // Загружаем данные при монтировании
  useEffect(() => {
    loadMyDayData();
  }, []);

  const loadMyDayData = async () => {
    try {
      // Гороскоп
      setLoadingHoroscope(true);
      const horoscopeRes = await fetch('/api/v1/horoscope/daily');
      
      if (horoscopeRes.ok) {
        const data = await horoscopeRes.json();
        setHoroscope(data);
      } else {
        // Заглушка — используем mock данные
        setHoroscope(mockHoroscope);
      }
      
      setLoadingHoroscope(false);

      // Лунный день
      setLoadingLunarDay(true);
      const lunarRes = await fetch('/api/v1/lunar-day');
      
      if (lunarRes.ok) {
        const data = await lunarRes.json();
        setLunarDay(data);
      } else {
        // Заглушка — используем mock данные
        setLunarDay(mockLunarDay);
      }
      
      setLoadingLunarDay(false);

      // Биоритмы
      setLoadingBiometrics(true);
      const bioRes = await fetch('/api/v1/biometrics/daily');
      
      if (bioRes.ok) {
        const data = await bioRes.json();
        setBiometrics(data);
      } else {
        // Заглушка — используем mock данные
        setBiometrics(mockBiometrics);
      }
      
      setLoadingBiometrics(false);
    } catch (error) {
      console.error('Ошибка загрузки данных Мой День:', error);
      
      // Ошибки — не блокируем загрузку остальных данных
      setLoadingHoroscope(false);
      setLoadingLunarDay(false);
      setLoadingBiometrics(false);
    }
  };

  return (
    <div className="my-day-screen">
      <h2>🌟 Что меня ждёт сегодня</h2>
      
      {/* Гороскоп */}
      <section className="day-section">
        <h3>Гороскоп на сегодня</h3>
        
        {horoscope && (
          <>
            <p><strong>{horoscope.sign}</strong></p>
            <div className="horoscope-text">{horoscope.text}</div>
          </>
        )}

        {!horoscope && !loadingHoroscope && (
          <p>Загрузка гороскопа...</p>
        )}
      </section>

      {/* Лунный день */}
      <section className="day-section">
        <h3>Лунный день</h3>
        
        {lunarDay && (
          <>
            <p><strong>{lunarDay.name}</strong></p>
            <div className="lunar-day-text">{lunarDay.text}</div>
          </>
        )}

        {!lunarDay && !loadingLunarDay && (
          <p>Загрузка лунного дня...</p>
        )}
      </section>

      {/* Биоритмы */}
      <section className="day-section">
        <h3>Биоритмы</h3>
        
        {biometrics && (
          <>
            <div className="bio-physical">{biometrics.physical}</div>
            <div className="bio-emotional">{biometrics.emotional}</div>
            <div className="bio-intellectual">{biometrics.intellectual}</div>
          </>
        )}

        {!biometrics && !loadingBiometrics && (
          <p>Загрузка биоритмов...</p>
        )}
      </section>
    </div>
  );
}

export default MyDayScreen;