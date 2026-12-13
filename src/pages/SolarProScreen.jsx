import { useState, useEffect } from 'react';
import useSolarPro from '../hooks/useSolarPro';
import NatalChart from '../components/svg/NatalChart/NatalChart';

function SolarProScreen() {
  const solar = useSolarPro();
  const [solarData, setSolarData] = useState(solar.solarData || null);
  
  useEffect(() => {
    if (solar.solarData) {
      setSolarData(solar.solarData);
    }
  }, [solar.solarData]);

  return (
    <div className="solar-pro-screen">
      <h2>☀️ Солнечный соляр</h2>
      
      {/* Круг с планетами */}
      {solarData && (
        <NatalChart 
          planets={solarData.planets || {}}
          angles={solarData.angles || {}}
          houses={solarData.houses || {}}
        />
      )}

      {/* Информация о соляре */}
      <div className="solar-pro-info">
        <h3>Солнечный соляр</h3>
        <p>Солнечный соляр — это астрологический расчёт, основанный на положении Солнца в момент вашего рождения.</p>
        
        {solarData && (
          <>
            <div className="info-row">
              <span><strong>Солнце:</strong></span>
              <span>{solarData.planets?.sun?.sign || '—'}</span>
            </div>
            <div className="info-row">
              <span><strong>Луна:</strong></span>
              <span>{solarData.planets?.moon?.sign || '—'}</span>
            </div>
          </>
        )}

        <button onClick={solar.loadSolarPro} className="solar-pro-btn">
          🔄 Обновить соляр
        </button>
      </div>
    </div>
  );
}

export default SolarProScreen;