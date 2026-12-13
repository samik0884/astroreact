import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './HelpKeeperScreen.css';

// --- Карточки Bento-сетки ---

const MyDayCard = () => (
  <div className="bento-card my-day">
    <h3>Что меня ждёт сегодня</h3>
    <p>Гороскоп, лунный день, биоритмы</p>
    <Link to="/my-day" className="card-link">Открыть →</Link>
  </div>
);

const DestinyCard = () => (
  <div className="bento-card destiny tall">
    <h3>Посмотреть Судьбу</h3>
    <p>Натал, Матрица Судьбы, Ба Цзы, Финансовый код, Соляр, Карма</p>
    <Link to="/destiny" className="card-link">Открыть →</Link>
  </div>
);

const RelationshipsCard = () => (
  <div className="bento-card relationships top-right">
    <h3>Отношения и Любовь</h3>
    <p>Синастрия, Детский гороскоп, Таро на партнёра</p>
    <Link to="/relationships" className="card-link">Открыть →</Link>
  </div>
);

const SignCard = () => (
  <div className="bento-card sign bottom-right">
    <h3>Получить знак</h3>
    <p>Таро, Руны, Ицзин, Рамли, Магический шар, Сонник</p>
    <Link to="/sign" className="card-link">Открыть →</Link>
  </div>
);

const ArtifactWorkshopCard = () => (
  <div className="bento-card artifact-workshop accent">
    <h3>Создать Талисман</h3>
    <p>Мастерская Артефактов: Сигила, Денежный код, Рунический оберег, Камень-Хранитель, Чайный алхимик и свечи</p>
    <Link to="/artifact-workshop" className="card-link">Создать →</Link>
  </div>
);

// --- Компонент кнопки "Раскрыть Книгу Теней" ---

const OpenFullModeButton = () => (
  <button 
    onClick={() => window.location.href = '/'}
    className="full-mode-btn"
  >
    Раскрыть Книгу Теней
  </button>
);

// --- Хуки для данных всех экранов с заглушками ---

function useAllData() {
  const [horoscope, setHoroscope] = useState(null);
  const [lunarDay, setLunarDay] = useState(null);
  const [biometrics, setBiometrics] = useState(null);
  
  useEffect(() => {
    loadMyDayData();
  }, []);

  // Заглушки для тестирования без реального бэкенда
  const mockHoroscope = {
    sign: 'Близнецы',
    text: 'Сегодня день перемен и новых возможностей. Успехи в делах, которые вы давно откладывали.'
  };

  const mockLunarDay = {
    name: 'Лунный день 12 (Водолей)',
    text: 'Отличный день для начала новых проектов и поиска нестандартных решений.'
  };

  const mockBiometrics = {
    physical: '<h4>Физический</h4><div class="value">87%</div>',
    emotional: '<h4>Эмоциональный</h4><div class="value">65%</div>',
    intellectual: '<h4>Интеллектуальный</h4><div class="value">92%</div>'
  };

  const loadMyDayData = async () => {
    try {
      // Гороскоп
      setLoadingHoroscope(true);
      const horoscopeRes = await fetch('/api/v1/horoscope/daily');
      
      if (horoscopeRes.ok) {
        const data = await horoscopeRes.json();
        setHoroscope(data);
      } else {
        // Заглушка — используем mock данные
        setHoroscope(mockHoroscope);
      }
      
      setLoadingHoroscope(false);

      // Лунный день
      setLoadingLunarDay(true);
      const lunarRes = await fetch('/api/v1/lunar-day');
      
      if (lunarRes.ok) {
        const data = await lunarRes.json();
        setLunarDay(data);
      } else {
        // Заглушка — используем mock данные
        setLunarDay(mockLunarDay);
      }
      
      setLoadingLunarDay(false);

      // Биоритмы
      setLoadingBiometrics(true);
      const bioRes = await fetch('/api/v1/biometrics/daily');
      
      if (bioRes.ok) {
        const data = await bioRes.json();
        setBiometrics(data);
      } else {
        // Заглушка — используем mock данные
        setBiometrics(mockBiometrics);
      }
      
      setLoadingBiometrics(false);
    } catch (error) {
      console.error('Ошибка загрузки данных Мой День:', error);
      
      // Ошибки — не блокируем загрузку остальных данных
      setLoadingHoroscope(false);
      setLoadingLunarDay(false);
      setLoadingBiometrics(false);
    }
  };

  return { horoscope, lunarDay, biometrics };
}

// --- Хук для данных Судьбы с заглушкой ---

function useDestinyData() {
  const [destinyData, setDestinyData] = useState(null);
  
  useEffect(() => {
    loadDestinyData();
  }, []);

  // Заглушка для тестирования
  const mockNatal = {
    planets: {
      sun: { sign: 'Близнецы' },
      moon: { sign: 'Рак' }
    }
  };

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

  return destinyData;
}

// --- Хук для данных Отношений с заглушкой ---

function useRelationshipsData() {
  const [synastryData, setSynastryData] = useState(null);
  
  useEffect(() => {
    loadRelationshipsData();
  }, []);

  // Заглушки для тестирования
  const mockSynastry = {
    planets: {
      sun: { sign: 'Близнецы' },
      moon: { sign: 'Рак' }
    },
    kids: { text: 'Детский гороскоп показывает гармоничные отношения с близкими.' },
    tarot: { card: { name: 'Влюблённые', meaning: 'Сегодня день любви и гармонии в отношениях.' } }
  };

  const loadRelationshipsData = async () => {
    try {
      // Синастрия
      setLoadingSynastry(true);
      const synastryRes = await fetch('/api/v1/synastry');
      
      if (synastryRes.ok) {
        const data = await synastryRes.json();
        setSynastryData(data);
      } else {
        // Заглушка — используем mock данные
        setSynastryData(mockSynastry);
      }
      
      setLoadingSynastry(false);

      // Детский гороскоп
      setLoadingKids(true);
      const kidsRes = await fetch('/api/v1/kids-horoscope');
      
      if (kidsRes.ok) {
        const data = await kidsRes.json();
        setSynastryData({ ...synastryData, kids: data });
      } else {
        // Заглушка — используем mock данные
        setSynastryData({ ...synastryData, kids: mockSynastry.kids });
      }
      
      setLoadingKids(false);

      // Таро на партнёра
      setLoadingTarotPartner(true);
      const tarotPartnerRes = await fetch('/api/v1/tarot/partner');
      
      if (tarotPartnerRes.ok) {
        const data = await tarotPartnerRes.json();
        setSynastryData({ ...synastryData, tarot: data });
      } else {
        // Заглушка — используем mock данные
        setSynastryData({ ...synastryData, tarot: mockSynastry.tarot });
      }
      
      setLoadingTarotPartner(false);
    } catch (error) {
      console.error('Ошибка загрузки данных Отношений:', error);
      
      // Ошибки — не блокируем загрузку остальных данных
      setLoadingSynastry(false);
      setLoadingKids(false);
      setLoadingTarotPartner(false);
    }
  };

  return synastryData;
}

// --- Хук для данных Знаков с заглушками ---

function useSignsData() {
  const [tarotData, setTarotData] = useState(null);
  const [runesData, setRunesData] = useState(null);
  const [ichingData, setIchingData] = useState(null);
  const [ramliData, setRamliData] = useState(null);
  
  useEffect(() => {
    loadSignsData();
  }, []);

  // Заглушки для тестирования
  const mockTarot = { card: { name: 'Влюблённые', meaning: 'Сегодня день любви и гармонии.' } };
  const mockRunes = { rune: { name: 'Фехнатль', meaning: 'Действие, решительность, воля к победе.' } };
  const mockIcing = { lines: [{ number: '1', type: 'yang', description: 'Старшая линия — мужская, активная энергия.' }] };
  const mockRamli = { result: { name: 'Крест', meaning: 'Переход от одного состояния к другому.' } };

  const loadSignsData = async () => {
    try {
      // Таро
      setLoadingTarot(true);
      const tarotRes = await fetch('/api/v1/tarot/single');
      
      if (tarotRes.ok) {
        const data = await tarotRes.json();
        setTarotData(data);
      } else {
        // Заглушка — используем mock данные
        setTarotData(mockTarot);
      }
      
      setLoadingTarot(false);

      // Руны
      setLoadingRunes(true);
      const runesRes = await fetch('/api/v1/runes');
      
      if (runesRes.ok) {
        const data = await runesRes.json();
        setRunesData(data);
      } else {
        // Заглушка — используем mock данные
        setRunesData(mockRunes);
      }
      
      setLoadingRunes(false);

      // Ицзин
      setLoadingIcing(true);
      const ichingRes = await fetch('/api/v1/iching/daily');
      
      if (ichingRes.ok) {
        const data = await ichingRes.json();
        setIchingData(data);
      } else {
        // Заглушка — используем mock данные
        setIchingData(mockIcing);
      }
      
      setLoadingIcing(false);

      // Рамли
      setLoadingRamli(true);
      const ramliRes = await fetch('/api/v1/sand/eastern_daily');
      
      if (ramliRes.ok) {
        const data = await ramliRes.json();
        setRamliData(data);
      } else {
        // Заглушка — используем mock данные
        setRamliData(mockRamli);
      }
      
      setLoadingRamli(false);
    } catch (error) {
      console.error('Ошибка загрузки данных Знаков:', error);
      
      // Ошибки — не блокируем загрузку остальных данных
      setLoadingTarot(false);
      setLoadingRunes(false);
      setLoadingIcing(false);
      setLoadingRamli(false);
    }
  };

  return { tarotData, runesData, ichingData, ramliData };
}

// --- Хук для данных Мастерской Артефактов с заглушками ---

function useSigilGenerator() {
  const [sigilData, setSigilData] = useState(null);
  
  useEffect(() => {
    generateSigil();
  }, []);

  // Заглушка для тестирования
  const mockSigil = { image: 'https://via.placeholder.com/1080x1920?text=Сигила+Дня' };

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
      } else {
        // Заглушка — используем mock данные
        setSigilData(mockSigil);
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

  // Заглушка для тестирования
  const mockFinancialCode = { code: '42', description: 'День денег — удача на финансовых делах.' };

  const loadFinancialCode = async () => {
    try {
      const res = await fetch('/api/v1/artifact/financial-code');
      if (res.ok) {
        const data = await res.json();
        setFinancialCode(data);
      } else {
        // Заглушка — используем mock данные
        setFinancialCode(mockFinancialCode);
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

  // Заглушка для тестирования
  const mockAmulet = { description: 'Рунический оберег защищает от негативной энергии.' };

  const loadRunicAmulet = async () => {
    try {
      const res = await fetch('/api/v1/artifact/runic-amulet');
      if (res.ok) {
        const data = await res.json();
        setAmuletData(data);
      } else {
        // Заглушка — используем mock данные
        setAmulet(mockAmulet);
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

  // Заглушка для тестирования
  const mockStone = { name: 'Кварц розовый', description: 'Усиливает любовь и гармонизирует отношения.' };

  const loadGuardianStone = async () => {
    try {
      const res = await fetch('/api/v1/artifact/guardian-stone');
      if (res.ok) {
        const data = await res.json();
        setStoneData(data);
      } else {
        // Заглушка — используем mock данные
        setStoneData(mockStone);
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

  // Заглушка для тестирования
  const mockTea = { name: 'Зелёный чай с мятой', description: 'Успокаивает и помогает принимать решения.' };

  const loadTeaAlchemist = async () => {
    try {
      const res = await fetch('/api/v1/artifact/tea-alchemist');
      if (res.ok) {
        const data = await res.json();
        setTeaData(data);
      } else {
        // Заглушка — используем mock данные
        setTea(mockTea);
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

  // Заглушка для тестирования
  const mockCandles = { name: 'Свеча белого цвета', description: 'Привлекает чистоту и гармонию в доме.' };

  const loadCandles = async () => {
    try {
      const res = await fetch('/api/v1/artifact/candles');
      if (res.ok) {
        const data = await res.json();
        setCandleData(data);
      } else {
        // Заглушка — используем mock данные
        setCandleData(mockCandles);
      }
    } catch (error) {
      console.error('Ошибка свечей:', error);
    }
  };

  return candleData;
}

function HelpKeeperScreen() {
  const navigate = useNavigate();
  
  // Переключатель полного режима
  const [autoFullMode, setAutoFullMode] = useState(true);
  
  useEffect(() => {
    // Проверяем localStorage для сохранённого выбора пользователя
    const saved = localStorage.getItem('auto_full_mode');
    if (saved !== null) {
      setAutoFullMode(saved === 'true');
    } else {
      // По умолчанию — сразу открывать полный режим
      setAutoFullMode(true);
    }
  }, []);

  const toggleAutoFullMode = () => {
    setAutoFullMode(!autoFullMode);
    
    // Сохраняем в localStorage для будущего использования
    localStorage.setItem('auto_full_mode', !autoFullMode.toString());
  };

  // Данные всех экранов
  const myDayData = useAllData();
  const destinyData = useDestinyData();
  const relationshipsData = useRelationshipsData();
  const signsData = useSignsData();
  const artifactWorkshopData = {
    sigil: useSigilGenerator(),
    financialCode: useFinancialCode(),
    amulet: useRunicAmulet(),
    stone: useGuardianStone(),
    tea: useTeaAlchemist(),
    candles: useCandles()
  };

  // Определяем, в каком режиме сейчас приложение
  const isFullMode = autoFullMode;

  return (
    <div className="help-keeper-screen">
      <h2 className="screen-title">📖 Помощь Хранителя Книги</h2>
      
      {/* Переключатель полного режима */}
      <label className="toggle-label">
        <input 
          type="checkbox" 
          checked={autoFullMode}
          onChange={toggleAutoFullMode}
        />
        <span className="toggle-slider"></span>
        <span>{autoFullMode ? 'Сразу открывать полный режим' : 'Остаться на этом экране'}</span>
      </label>

      {/* Bento-сетка */}
      <div className="bento-grid">
        <MyDayCard />
        
        <DestinyCard />
        <RelationshipsCard />
        <SignCard />
        
        <ArtifactWorkshopCard />
      </div>

      {/* Кнопка полного режима (если не выбрано) */}
      {!autoFullMode && (
        <OpenFullModeButton />
      )}
    </div>
  );
}

export default HelpKeeperScreen;