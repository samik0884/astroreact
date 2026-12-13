import { useState, useEffect } from 'react';
import useNatal from '../hooks/useNatal';
import NatalChart from '../components/svg/NatalChart/NatalChart';

function NatalScreen() {
  const natal = useNatal();
  const [dateString, setDateString] = useState('');
  const [timeString, setTimeString] = useState('');
  const [gender, setGender] = useState(0); // 0 - не выбрано, 1 - мужской, 2 - женский
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    // Загружаем дату и время из localStorage или Telegram session
    const savedDate = localStorage.getItem('natal_date');
    const savedTime = localStorage.getItem('natal_time');
    
    if (savedDate) setDateString(savedDate);
    if (savedTime) setTimeString(savedTime);
  }, []);

  const handleSubmit = async () => {
    if (!dateString || !timeString) return;

    try {
      // Форматируем дату для API
      const dateObj = new Date(dateString + 'T' + timeString);
      
      const result = await natal.calculateNatalChart(dateObj, gender);
      setChartData(result);
      
      // Сохраняем в localStorage
      localStorage.setItem('natal_date', dateString);
      localStorage.setItem('natal_time', timeString);
      localStorage.setItem('natal_gender', gender.toString());
    } catch (error) {
      console.error('Ошибка расчёта натальной карты:', error);
      alert('Не удалось рассчитать карту. Проверьте дату и время.');
    }
  };

  const handleReset = () => {
    setDateString('');
    setTimeString('');
    setGender(0);
    setChartData(null);
    localStorage.removeItem('natal_date');
    localStorage.removeItem('natal_time');
    localStorage.removeItem('natal_gender');
  };

  return (
    <div className="natal-screen">
      <h2>🌟 Натальная карта</h2>
      
      {/* Форма ввода */}
      {!chartData && !dateString && (
        <div className="natal-form">
          <label>Дата рождения:</label>
          <input 
            type="date" 
            value={dateString}
            onChange={(e) => setDateString(e.target.value)}
            className="natal-input"
          />

          <label>Время рождения:</label>
          <input 
            type="time" 
            value={timeString}
            onChange={(e) => setTimeString(e.target.value)}
            className="natal-input"
          />

          <label>Пол:</label>
          <div className="gender-selector">
            <button 
              onClick={() => setGender(1)}
              className={`gender-btn ${gender === 1 ? 'active' : ''}`}
            >
              👨 Мужской
            </button>
            <button 
              onClick={() => setGender(2)}
              className={`gender-btn ${gender === 2 ? 'active' : ''}`}
            >
              👩 Женский
            </button>
          </div>

          <button onClick={handleSubmit} className="natal-submit">
            Рассчитать карту 🌟
          </button>
        </div>
      )}

      {/* Результат */}
      {chartData && (
        <div className="natal-result">
          <h3>Ваша натальная карта</h3>
          
          <NatalChart 
            planets={chartData.planets}
            angles={chartData.angles}
            houses={chartData.houses}
          />

          <div className="natal-info">
            <p><strong>Солнце:</strong> {chartData.planets.sun?.sign || '—'}</p>
            <p><strong>Луна:</strong> {chartData.planets.moon?.sign || '—'}</p>
            <p><strong>Асцендент:</strong> {chartData.angles.ascendant || '—'}</p>
          </div>

          <button onClick={handleReset} className="natal-reset">
            🔄 Новая карта
          </button>
        </div>
      )}
    </div>
  );
}

export default NatalScreen;