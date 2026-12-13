import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './SignScreen.css';

function SignScreen() {
  const [tarotData, setTarotData] = useState(null);
  const [runesData, setRunesData] = useState(null);
  const [ichingData, setIchingData] = useState(null);
  const [ramliData, setRamliData] = useState(null);
  
  // Состояния загрузки
  const [loadingTarot, setLoadingTarot] = useState(true);
  const [loadingRunes, setLoadingRunes] = useState(true);
  const [loadingIcing, setLoadingIcing] = useState(true);
  const [loadingRamli, setLoadingRamli] = useState(true);

  // Загружаем данные при монтировании
  useEffect(() => {
    loadSignsData();
  }, []);

  const loadSignsData = async () => {
    try {
      // Таро
      setLoadingTarot(true);
      const tarotRes = await fetch('/api/v1/tarot/single');
      
      if (tarotRes.ok) {
        const data = await tarotRes.json();
        setTarotData(data);
      }
      
      setLoadingTarot(false);

      // Руны
      setLoadingRunes(true);
      const runesRes = await fetch('/api/v1/runes');
      
      if (runesRes.ok) {
        const data = await runesRes.json();
        setRunesData(data);
      }
      
      setLoadingRunes(false);

      // Ицзин
      setLoadingIcing(true);
      const ichingRes = await fetch('/api/v1/iching/daily');
      
      if (ichingRes.ok) {
        const data = await ichingRes.json();
        setIchingData(data);
      }
      
      setLoadingIcing(false);

      // Рамли
      setLoadingRamli(true);
      const ramliRes = await fetch('/api/v1/sand/eastern_daily');
      
      if (ramliRes.ok) {
        const data = await ramliRes.json();
        setRamliData(data);
      }
      
      setLoadingRamli(false);
    } catch (error) {
      console.error('Ошибка загрузки данных Знаков:', error);
      
      // Ошибки — не блокируем загрузку остальных данных
      setLoadingTarot(false);
      setLoadingRunes(false);
      setLoadingIcing(false);
      setLoadingRamli(false);
    }
  };

  return (
    <div className="sign-screen">
      {/* ← Кнопка Назад на главный экран */}
      <Link to="/" className="back-button">
        ← Помощь Хранителя Книги
      </Link>
      
      <h2>✨ Получить знак</h2>
      
      {/* Таро */}
      <section className="sign-section">
        <h3>🃏 Таро</h3>
        
        {tarotData && (
          <>
            <p><strong>{tarotData.card?.name || '—'}</strong></p>
            <div className="tarot-meaning">{tarotData.card?.meaning || '—'}</div>
          </>
        )}

        {!tarotData && !loadingTarot && (
          <p>Загрузка Таро...</p>
        )}
      </section>

      {/* Руны */}
      <section className="sign-section">
        <h3>⚛️ Руны</h3>
        
        {runesData && (
          <>
            <p><strong>{runesData.rune?.name || '—'}</strong></p>
            <div className="rune-meaning">{runesData.rune?.meaning || '—'}</div>
          </>
        )}

        {!runesData && !loadingRunes && (
          <p>Загрузка Руны...</p>
        )}
      </section>

      {/* Ицзин */}
      <section className="sign-section">
        <h3>⚛️ Ицзин</h3>
        
        {ichingData && ichingData.lines && (
          <>
            <div className="iching-lines">
              {ichingData.lines.map((line, idx) => (
                <div key={idx} className={`iching-line ${line.type}`}>
                  <span>{line.number}</span>
                  <p>{line.description}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {!ichingData && !loadingIcing && (
          <p>Загрузка Ицзин...</p>
        )}
      </section>

      {/* Рамли */}
      <section className="sign-section">
        <h3>🧪 Рамли</h3>
        
        {ramliData && (
          <>
            <p><strong>{ramliData.result?.name || '—'}</strong></p>
            <div className="ramli-meaning">{ramliData.result?.meaning || '—'}</div>
          </>
        )}

        {!ramliData && !loadingRamli && (
          <p>Загрузка Рамли...</p>
        )}
      </section>
    </div>
  );
}

export default SignScreen;