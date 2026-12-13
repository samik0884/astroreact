import React from 'react';

// --- SVG компоненты для натальной карты ---

const NatalChart = ({ planets, angles, houses }) => {
  // Создаём круги для планет
  const planetCircles = Object.entries(planets || {}).map(([name, data]) => (
    <circle
      key={name}
      cx={data.x}
      cy={data.y}
      r={12}
      fill="white"
      stroke="#b9aaff"
      strokeWidth="2"
      className="planet-circle"
    >
      <text
        x={data.x + 16}
        y={data.y - 4}
        fontSize="10"
        fontWeight="bold"
        fill="#333"
      >
        {name[0]}
      </text>
    </circle>
  ));

  // Создаём линии для аспектов (упрощённо)
  const aspectLines = Object.entries(angles || {}).map(([name, data]) => (
    <line
      key={name}
      x1={data.from.x}
      y1={data.from.y}
      x2={data.to.x}
      y2={data.to.y}
      stroke="#8c7ae6"
      strokeWidth="0.5"
      opacity="0.4"
    />
  ));

  return (
    <div className="natal-chart">
      {/* Круг с планетами */}
      <svg viewBox="-120 -120 240 240" className="chart-svg">
        {/* Фон — круг */}
        <circle cx="0" cy="0" r="115" fill="none" stroke="#b9aaff" strokeWidth="1" />

        {/* Планеты */}
        {planetCircles}

        {/* Линии аспектов (упрощённо) */}
        {aspectLines}
      </svg>

      <div className="chart-legend">
        <span>Sun</span>
        <span>Moon</span>
        <span>Mars</span>
        <span>Jupiter</span>
        <span>Saturn</span>
        <span>Uranus</span>
        <span>Neptune</span>
        <span>Pluto</span>
      </div>
    </div>
  );
};

export default NatalChart;