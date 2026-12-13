import { useState, useEffect } from 'react';
import './RelationshipsScreen.css';

// --- Заглушки для тестирования без реального бэкенда ---
const mockSynastry = {
  planets: {
    sun: { sign: 'Близнецы' },
    moon: { sign: 'Рак' }
  },
  kids: { text: 'Детский гороскоп показывает гармоничные отношения с близкими.' },
  tarot: { card: { name: 'Влюблённые', meaning: 'Сегодня день любви и гармонии в отношениях.' } }
};

function RelationshipsScreen() {
  const [synastryData, setSynastryData] = useState(null);
  
  // Состояния загрузки
  const [loadingSynastry, setLoadingSynastry] = useState(true);
  const [loadingKids, setLoadingKids] = useState(true);
  const [loadingTarotPartner, setLoadingTarotPartner] = useState(true);

  // Загружаем данные при монтировании
  useEffect(() => {
    loadRelationshipsData();
  }, []);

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

  return (
    <div className="relationships-screen">
      <h2>💞 Отношения и Любовь</h2>
      
      {/* Синастрия */}
      <section className="relationship-section">
        <h3>Синастрия</h3>
        
        {synastryData && synastryData.planets && (
          <>
            <p><strong>Солнце:</strong> {synastryData.planets.sun?.sign || '—'}</p>
            <p><strong>Луна:</strong> {synastryData.planets.moon?.sign || '—'}</p>
            
            {/* Здесь будет SVG-график синастрии */}
          </>
        )}

        {!synastryData && !loadingSynastry && (
          <p>Загрузка синастрии...</p>
        )}
      </section>

      {/* Детский гороскоп */}
      <section className="relationship-section">
        <h3>Детский гороскоп</h3>
        
        {synastryData && synastryData.kids && (
          <>
            <p>{synastryData.kids.text || '—'}</p>
          </>
        )}

        {!synastryData && !loadingKids && (
          <p>Загрузка детского гороскопа...</p>
        )}
      </section>

      {/* Таро на партнёра */}
      <section className="relationship-section">
        <h3>Таро на партнёра</h3>
        
        {synastryData && synastryData.tarot && (
          <>
            <p>{synastryData.tarot.card?.name || '—'}</p>
            <div className="tarot-meaning">{synastryData.tarot.card?.meaning || '—'}</div>
          </>
        )}

        {!synastryData && !loadingTarotPartner && (
          <p>Загрузка Таро на партнёра...</p>
        )}
      </section>
    </div>
  );
}

export default RelationshipsScreen;