import { useState, useEffect } from 'react';
import './ArtifactWorkshopScreen.css';

// --- Хуки для данных Мастерской Артефактов с состояниями загрузки ---

function useSigilGenerator() {
  const [sigilData, setSigilData] = useState(null);
  
  useEffect(() => {
    generateSigil();
  }, []);

  const generateSigil = async () => {
    try {
      // В реальном проекте — Canvas-генерация с загрузкой фона из галереи
      // Здесь имитация: загружаем JSON с данными сигилы
      
      const sigilRes = await fetch('/api/v1/artifact/sigil');
      if (sigilRes.ok) {
        const data = await sigilRes.json();
        setSigilData(data);
        
        // Сохраняем в localStorage для отправки в бот
        localStorage.setItem('my_sigil', JSON.stringify(data));
      }
    } catch (error) {
      console.error('Ошибка генерации Сигилы:', error);
    }
  };

  return { sigilData, generateSigil };
}

function useFinancialCode() {
  const [financialCode, setFinancialCode] = useState(null);
  
  useEffect(() => {
    loadFinancialCode();
  }, []);

  const loadFinancialCode = async () => {
    try {
      const res = await fetch('/api/v1/artifact/financial-code');
      if (res.ok) {
        const data = await res.json();
        setFinancialCode(data);
      }
    } catch (error) {
      console.error('Ошибка денежного кода:', error);
    }
  };

  return financialCode;
}

function useRunicAmulet() {
  const [amuletData, setAmuletData] = useState(null);
  
  useEffect(() => {
    loadRunicAmulet();
  }, []);

  const loadRunicAmulet = async () => {
    try {
      const res = await fetch('/api/v1/artifact/runic-amulet');
      if (res.ok) {
        const data = await res.json();
        setAmuletData(data);
      }
    } catch (error) {
      console.error('Ошибка рунического оберега:', error);
    }
  };

  return amuletData;
}

function useGuardianStone() {
  const [stoneData, setStoneData] = useState(null);
  
  useEffect(() => {
    loadGuardianStone();
  }, []);

  const loadGuardianStone = async () => {
    try {
      const res = await fetch('/api/v1/artifact/guardian-stone');
      if (res.ok) {
        const data = await res.json();
        setStoneData(data);
      }
    } catch (error) {
      console.error('Ошибка камня-хранителя:', error);
    }
  };

  return stoneData;
}

function useTeaAlchemist() {
  const [teaData, setTeaData] = useState(null);
  
  useEffect(() => {
    loadTeaAlchemist();
  }, []);

  const loadTeaAlchemist = async () => {
    try {
      const res = await fetch('/api/v1/artifact/tea-alchemist');
      if (res.ok) {
        const data = await res.json();
        setTeaData(data);
      }
    } catch (error) {
      console.error('Ошибка чайного алхимика:', error);
    }
  };

  return teaData;
}

function useCandles() {
  const [candleData, setCandleData] = useState(null);
  
  useEffect(() => {
    loadCandles();
  }, []);

  const loadCandles = async () => {
    try {
      const res = await fetch('/api/v1/artifact/candles');
      if (res.ok) {
        const data = await res.json();
        setCandleData(data);
      }
    } catch (error) {
      console.error('Ошибка свечей:', error);
    }
  };

  return candleData;
}

function ArtifactWorkshopScreen() {
  // Состояния загрузки
  const [loadingSigil, setLoadingSigil] = useState(true);
  const [loadingFinancialCode, setLoadingFinancialCode] = useState(true);
  const [loadingAmulet, setLoadingAmulet] = useState(true);
  const [loadingStone, setLoadingStone] = useState(true);
  const [loadingTea, setLoadingTea] = useState(true);
  const [loadingCandles, setLoadingCandles] = useState(true);

  // Данные всех артефактов
  const sigilData = useSigilGenerator();
  const financialCode = useFinancialCode();
  const amulet = useRunicAmulet();
  const stone = useGuardianStone();
  const tea = useTeaAlchemist();
  const candles = useCandles();

  // Загружаем все данные при монтировании
  useEffect(() => {
    loadAllArtifactData();
  }, []);

  const loadAllArtifactData = async () => {
    try {
      // Сигила Дня
      setLoadingSigil(true);
      const sigilRes = await fetch('/api/v1/artifact/sigil');
      
      if (sigilRes.ok) {
        const data = await sigilRes.json();
        setSigilData(data);
        
        // Сохраняем в localStorage для отправки в бот
        localStorage.setItem('my_sigil', JSON.stringify(data));
      }
      
      setLoadingSigil(false);

      // Денежный код
      setLoadingFinancialCode(true);
      const financialRes = await fetch('/api/v1/artifact/financial-code');
      
      if (financialRes.ok) {
        const data = await financialRes.json();
        setFinancialCode(data);
      }
      
      setLoadingFinancialCode(false);

      // Рунический оберег
      setLoadingAmulet(true);
      const amuletRes = await fetch('/api/v1/artifact/runic-amulet');
      
      if (amuletRes.ok) {
        const data = await amuletRes.json();
        setAmulet(data);
      }
      
      setLoadingAmulet(false);

      // Камень-хранитель
      setLoadingStone(true);
      const stoneRes = await fetch('/api/v1/artifact/guardian-stone');
      
      if (stoneRes.ok) {
        const data = await stoneRes.json();
        setStone(data);
      }
      
      setLoadingStone(false);

      // Чайный алхимик
      setLoadingTea(true);
      const teaRes = await fetch('/api/v1/artifact/tea-alchemist');
      
      if (teaRes.ok) {
        const data = await teaRes.json();
        setTea(data);
      }
      
      setLoadingTea(false);

      // Свечи
      setLoadingCandles(true);
      const candlesRes = await fetch('/api/v1/artifact/candles');
      
      if (candlesRes.ok) {
        const data = await candlesRes.json();
        setCandleData(data);
      }
      
      setLoadingCandles(false);
    } catch (error) {
      console.error('Ошибка загрузки данных Мастерской Артефактов:', error);
      
      // Ошибки — не блокируем загрузку остальных данных
      setLoadingSigil(false);
      setLoadingFinancialCode(false);
      setLoadingAmulet(false);
      setLoadingStone(false);
      setLoadingTea(false);
      setLoadingCandles(false);
    }
  };

  return (
    <div className="artifact-workshop-screen">
      <h2>🔮 Мастерская Артефактов</h2>
      
      {/* Сигила Дня */}
      <section className="artifact-section sigil-section">
        <h3>Сигила Дня 1080×1920</h3>
        
        {sigilData && (
          <>
            <img 
              src={sigilData.image || ''} 
              alt="Сигила дня"
              className="sigil-image"
            />
            <button onClick={sigil.generateSigil} className="sigil-btn">
              🔄 Пересоздать Сигилу
            </button>
          </>
        )}

        {!sigilData && !loadingSigil && (
          <p>Загрузка Сигилы...</p>
        )}
      </section>

      {/* Денежный код */}
      <section className="artifact-section financial-code">
        <h3>💰 Денежный код</h3>
        
        {financialCode && (
          <>
            <div className="code-display">{financialCode.code}</div>
            <p>{financialCode.description || '—'}</p>
          </>
        )}

        {!financialCode && !loadingFinancialCode && (
          <p>Загрузка денежного кода...</p>
        )}
      </section>

      {/* Рунический оберег */}
      <section className="artifact-section runic-amulet">
        <h3>🧪 Рунический оберег</h3>
        
        {amulet && (
          <>
            <p>{amulet.description || '—'}</p>
            <div className="amulet-options">
              <button onClick={() => alert('Оберег для дома')} className="amulet-btn">
                🏠 Для дома
              </button>
              <button onClick={() => alert('Оберег для авто')} className="amulet-btn">
                🚗 Для авто
              </button>
              <button onClick={() => alert('Оберег для питомца')} className="amulet-btn">
                🐾 Для питомца
              </button>
            </div>
          </>
        )}

        {!amulet && !loadingAmulet && (
          <p>Загрузка рунического оберега...</p>
        )}
      </section>

      {/* Камень-хранитель */}
      <section className="artifact-section guardian-stone">
        <h3>💎 Камень-Хранитель</h3>
        
        {stone && (
          <>
            <div className="stone-display">{stone.name}</div>
            <p>{stone.description || '—'}</p>
          </>
        )}

        {!stone && !loadingStone && (
          <p>Загрузка камня-хранителя...</p>
        )}
      </section>

      {/* Чайный алхимик */}
      <section className="artifact-section tea-alchemist">
        <h3>🍵 Чайный алхимик</h3>
        
        {tea && (
          <>
            <div className="tea-display">{tea.name}</div>
            <p>{tea.description || '—'}</p>
          </>
        )}

        {!tea && !loadingTea && (
          <p>Загрузка чайного алхимика...</p>
        )}
      </section>

      {/* Свечи */}
      <section className="artifact-section candles">
        <h3>🕯️ Свечи</h3>
        
        {candles && (
          <>
            <div className="candle-display">{candles.name}</div>
            <p>{candles.description || '—'}</p>
          </>
        )}

        {!candles && !loadingCandles && (
          <p>Загрузка свечей...</p>
        )}
      </section>
    </div>
  );
}

export default ArtifactWorkshopScreen;