import { useState, useEffect } from 'react';
import useTransit from '../hooks/useTransit';
import TransitChart from '../components/svg/TransitChart/TransitChart';

function TransitScreen() {
  const transit = useTransit();
  const [selectedPlanet, setSelectedPlanet] = useState(null);
  const [transitsData, setTransitsData] = useState(transit.transitData || {});

  useEffect(() => {
    if (transit.transitData) {
      setTransitsData(transit.transitData);
    }
  }, [transit.transitData]);

  const handlePlanetClick = (planetName) => {
    setSelectedPlanet(planetName);
    
    // В реальном проекте — запрос к API для получения транзитов планеты
    fetch(`/api/v1/transit/${planetName}`)
      .then(res => res.json())
      .then(data => console.log(`Транзиты ${planetName}:`, data))
      .catch(err => console.error('Ошибка:', err));
  };

  return (
    <div className="transit-screen">
      <h2>🚀 Транзиты</h2>
      
      {/* Круг с планетами */}
      <TransitChart transits={transitsData} />
      
      {/* Список планет для клика */}
      <div className="planet-list">
        {Object.keys(transitsData).map(planet => (
          <button
            key={planet}
            onClick={() => handlePlanetClick(planet)}
            className={`planet-btn ${selectedPlanet === planet ? 'active' : ''}`}
          >
            {planet[0]} — Транзиты планеты
          </button>
        ))}
      </div>

      {/* Информация о выбранной планете */}
      <div className="transit-info">
        <h3>Транзиты {selectedPlanet}</h3>
        <p>Здесь будут отображаться транзиты планеты...</p>
      </div>
    </div>
  );
}

export default TransitScreen;