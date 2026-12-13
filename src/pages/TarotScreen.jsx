import { useState, useEffect } from 'react';
import useTarot from '../hooks/useTarot';

function TarotScreen() {
  const tarot = useTarot();
  const [tarotData, setTarotData] = useState(tarot.tarotData || null);
  
  useEffect(() => {
    if (tarot.tarotData) {
      setTarotData(tarot.tarotData);
    }
  }, [tarot.tarotData]);

  return (
    <div className="tarot-screen">
      <h2>🃏 Таро</h2>
      
      {/* Карты расклада */}
      {tarotData && tarotData.cards && (
        <div className="tarot-cards">
          {tarotData.cards.map((card, idx) => (
            <div key={idx} className={`tarot-card ${card.position}`}>
              <h3>{card.name}</h3>
              <p className="card-position">{card.position}</p>
              <p className="card-meaning">{card.meaning}</p>
            </div>
          ))}
        </div>
      )}

      {/* Информация о раскладе */}
      <div className="tarot-info">
        <h3>Расклад</h3>
        
        {tarotData && (
          <>
            <p><strong>Тип расклада:</strong> {tarotData.type || '—'}</p>
            
            {/* Интерпретация */}
            {tarotData.interpretation && (
              <div className="interpretation">
                <h4>Интерпретация</h4>
                <p>{tarotData.interpretation}</p>
              </div>
            )}

            {/* Рекомендации */}
            {tarotData.recommendations && (
              <div className="recommendations">
                <h4>Рекомендации</h4>
                <ul>
                  {tarotData.recommendations.map((rec, idx) => (
                    <li key={idx}>{rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}

        <button onClick={tarot.loadTarot} className="tarot-btn">
          🔄 Перерасчитать расклад
        </button>
      </div>
    </div>
  );
}

export default TarotScreen;