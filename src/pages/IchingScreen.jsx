import { useState, useEffect } from 'react';
import useIcing from '../hooks/useIcing';

function IchingScreen() {
  const iching = useIcing();
  const [ichingData, setIchingData] = useState(iching.ichingData || null);
  
  useEffect(() => {
    if (iching.ichingData) {
      setIchingData(iching.ichingData);
    }
  }, [iching.ichingData]);

  return (
    <div className="iching-screen">
      <h2>⚛️ Ицзин оракул</h2>
      
      {/* Линии Ицзин */}
      {ichingData && ichingData.lines && (
        <div className="iching-lines">
          {ichingData.lines.map((line, idx) => (
            <div key={idx} className={`iching-line ${line.type}`}>
              <span>{line.number}</span>
              <span className="line-type">{line.type === 'yang' ? '☯️' : '⚋️'}</span>
              <p>{line.description}</p>
            </div>
          ))}
        </div>
      )}

      {/* Интерпретация */}
      <div className="iching-info">
        <h3>Расклад Ицзин</h3>
        
        {ichingData && (
          <>
            <p><strong>Вопрос:</strong></p>
            <p>{ichingData.question || '—'}</p>
            
            {/* Интерпретация */}
            {ichingData.interpretation && (
              <div className="interpretation">
                <h4>Интерпретация</h4>
                <p>{ichingData.interpretation}</p>
              </div>
            )}

            {/* Рекомендации */}
            {ichingData.recommendations && (
              <div className="recommendations">
                <h4>Рекомендации</h4>
                <ul>
                  {ichingData.recommendations.map((rec, idx) => (
                    <li key={idx}>{rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}

        <button onClick={iching.loadIcing} className="iching-btn">
          🔄 Новый расклад
        </button>
      </div>
    </div>
  );
}

export default IchingScreen;