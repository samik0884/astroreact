import { useState, useEffect } from 'react';
import useSynastry from '../hooks/useSynastry';
import NatalChart from '../components/svg/NatalChart/NatalChart';

function SynastryScreen() {
  const synastry = useSynastry();
  const [synastryData, setSynastryData] = useState(synastry.synastryData || null);
  
  useEffect(() => {
    if (synastry.synastryData) {
      setSynastryData(synastry.synastryData);
    }
  }, [synastry.synastryData]);

  return (
    <div className="synastry-screen">
      <h2>💞 Совместимость душ</h2>
      
      {/* Круг с планетами */}
      {synastryData && (
        <NatalChart 
          planets={synastryData.planets || {}}
          angles={synastryData.angles || {}}
          houses={synastryData.houses || {}}
        />
      )}

      {/* Информация о совместимости */}
      <div className="synastry-info">
        <h3>Анализ совместимости</h3>
        
        {synastryData && (
          <>
            <p><strong>Солнце:</strong> {synastryData.planets?.sun?.sign || '—'}</p>
            <p><strong>Луна:</strong> {synastryData.planets?.moon?.sign || '—'}</p>
            
            {/* Аспекты */}
            <div className="aspects-section">
              <h4>Аспекты</h4>
              {synastryData.aspects && Object.entries(synastryData.aspects).map(([name, data]) => (
                <div key={name} className={`aspect-item ${data.type}`}>
                  <span>{name}</span>
                  <span className="aspect-angle">{data.angle || '—'}</span>
                </div>
              ))}
            </div>

            {/* Интерпретация */}
            {synastryData.interpretation && (
              <p className="interpretation">
                {synastryData.interpretation}
              </p>
            )}
          </>
        )}

        <button onClick={synastry.loadSynastry} className="synastry-btn">
          🔄 Обновить совместимость
        </button>
      </div>
    </div>
  );
}

export default SynastryScreen;