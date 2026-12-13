import React from 'react';

// --- SVG компонент для транзитов ---

const TransitChart = ({ transits }) => {
  // Создаём круги для планет (транзиты)
  const transitCircles = Object.entries(transits || {}).map(([name, data]) => (
    <circle
      key={name}
      cx={data.x}
      cy={data.y}
      r={10}
      fill="white"
      stroke="#8c7ae6"
      strokeWidth="2"
      className="transit-circle"
    >
      <text
        x={data.x + 14}
        y={data.y - 3}
        fontSize="9"
        fontWeight="bold"
        fill="#333"
      >
        {name[0]}
      </text>
    </circle>
  ));

  return (
    <div className="transit-chart">
      {/* Круг с транзитами */}
      <svg viewBox="-120 -120 240 240" className="chart-svg">
        {/* Фон — круг */}
        <circle cx="0" cy="0" r="115" fill="none" stroke="#8c7ae6" strokeWidth="1" />

        {/* Транзиты */}
        {transitCircles}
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

export default TransitChart;