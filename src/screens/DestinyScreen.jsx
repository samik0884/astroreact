import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './DestinyScreen.css';

// --- Заглушки для тестирования без реального бэкенда ---
const mockNatal = {
  planets: {
    sun: { sign: 'Близнецы' },
    moon: { sign: 'Рак' }
  }
};

function DestinyScreen() {
  const [destinyData, setDestinyData] = useState(null);
  
  // Состояние загрузки
  const [loading, setLoading] = useState(true);

  // Загружаем данные при монтировании
  useEffect(() => {
    loadDestinyData();
  }, []);

  const loadDestinyData = async () => {
    try {
      // Натальная карта
      setLoading(true);
      const natalRes = await fetch('/api/v1/natal');
      
      if (natalRes.ok) {
        const data = await natalRes.json();
        setDestinyData(data);
      } else {
        // Заглушка — используем mock данные
        setDestinyData(mockNatal);
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Ошибка загрузки данных Судьбы:', error);
      setLoading(false);
    }
  };

  return (
    <div className="destiny-screen">
      <h2>🔮 Посмотреть Судьбу</h2>
      
      {/* Навигация по разделам */}
      <nav className="destiny-nav">
        <Link to="/destiny/natal" className={`destiny-link ${destinyData?.planets ? 'active' : ''}`}>
          🌟 Натальная карта
        </Link>
        <Link to="/destiny/matrix" className={`destiny-link ${destinyData?.matrix ? 'active' : ''}`}>
          🔮 Матрица Судьбы
        </Link>
        <Link to="/destiny/bazi" className={`destiny-link ${destinyData?.bazi ? 'active' : ''}`}>
          🌏 Ба Цзы
        </Link>
        <Link to="/destiny/financial-code" className={`destiny-link ${destinyData?.financialCode ? 'active' : ''}`}>
          💰 Финансовый код
        </Link>
        <Link to="/destiny/solar-pro" className={`destiny-link ${destinyData?.solarPro ? 'active' : ''}`}>
          ☀️ Солнечный соляр
        </Link>
        <Link to="/destiny/karma" className={`destiny-link ${destinyData?.karma ? 'active' : ''}`}>
          📜 Карма
        </Link>
      </nav>

      {/* Контент раздела */}
      <div className="destiny-content">
        {destinyData && destinyData.planets && (
          <>
            <h3>Натальная карта</h3>
            <p>{destinyData.planets.sun?.sign || '—'}</p>
            <p>{destinyData.planets.moon?.sign || '—'}</p>
            
            {/* Здесь будет SVG-график натальной карты */}
          </>
        )}

        {destinyData && destinyData.matrix && (
          <>
            <h3>Матрица Судьбы</h3>
            <p>{destinyData.matrix.interpretation || '—'}</p>
          </>
        )}

        {destinyData && destinyData.bazi && (
          <>
            <h3>Ба Цзы</h3>
            <p>{destinyData.bazi.analysis || '—'}</p>
          </>
        )}

        {destinyData && destinyData.financialCode && (
          <>
            <h3>Финансовый код</h3>
            <p>{destinyData.financialCode.code || '—'}</p>
          </>
        )}

        {destinyData && destinyData.solarPro && (
          <>
            <h3>Солнечный соляр</h3>
            <p>{destinyData.solarPro.text || '—'}</p>
          </>
        )}

        {destinyData && destinyData.karma && (
          <>
            <h3>Карма</h3>
            <p>{destinyData.karma.description || '—'}</p>
          </>
        )}
      </div>
    </div>
  );
}

export default DestinyScreen;