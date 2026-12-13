import { useState, useEffect } from 'react';
import useMatrix from '../hooks/useMatrix';

function MatrixScreen() {
  const matrix = useMatrix();
  const [matrixData, setMatrixData] = useState(matrix.matrixData || null);
  
  useEffect(() => {
    if (matrix.matrixData) {
      setMatrixData(matrix.matrixData);
    }
  }, [matrix.matrixData]);

  return (
    <div className="matrix-screen">
      <h2>🔮 Матрица Судьбы</h2>
      
      {/* Здесь будет SVG-график матрицы */}
      {matrixData && (
        <svg viewBox="-150 -150 300 300" className="matrix-svg">
          {/* Рисуем сетку и линии матрицы */}
          <line x1="-75" y1="-75" x2="75" y2="75" stroke="#8c7ae6" strokeWidth="1" />
          <line x1="75" y1="-75" x2="-75" y2="75" stroke="#8c7ae6" strokeWidth="1" />
          
          {/* Планеты */}
          {matrixData.planets && Object.entries(matrixData.planets).map(([name, data]) => (
            <circle
              key={name}
              cx={data.x}
              cy={data.y}
              r={8}
              fill="white"
              stroke="#b9aaff"
              strokeWidth="2"
            >
              <text x={data.x + 10} y={data.y - 3} fontSize="8">{name[0]}</text>
            </circle>
          ))}
        </svg>
      )}

      {/* Информация о матрице */}
      <div className="matrix-info">
        <h3>Анализ Матрицы Судьбы</h3>
        
        {matrixData && (
          <>
            <p><strong>Солнце:</strong> {matrixData.planets?.sun?.sign || '—'}</p>
            <p><strong>Луна:</strong> {matrixData.planets?.moon?.sign || '—'}</p>
            
            {/* Интерпретация */}
            {matrixData.interpretation && (
              <div className="interpretation">
                <h4>Интерпретация</h4>
                <p>{matrixData.interpretation}</p>
              </div>
            )}

            {/* Рекомендации */}
            {matrixData.recommendations && (
              <div className="recommendations">
                <h4>Рекомендации</h4>
                <ul>
                  {matrixData.recommendations.map((rec, idx) => (
                    <li key={idx}>{rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}

        <button onClick={matrix.loadMatrix} className="matrix-btn">
          🔄 Пересчитать матрицу
        </button>
      </div>
    </div>
  );
}

export default MatrixScreen;