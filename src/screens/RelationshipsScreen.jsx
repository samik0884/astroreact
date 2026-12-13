import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { API_BASE } from '../config/api';
import PersonPresetSelector from '../components/shared/PersonPresetSelector';
import CityAutocompleteInput from '../components/shared/CityAutocompleteInput';

const TILES = [
  { id: 'synastry', title: 'Синастрия', sub: 'Наложение двух Радиксов и аспекты', icon: '💞' },
  { id: 'kids', title: 'Детский гороскоп', sub: 'Таланты, характер и сказка судьбы', icon: '🌟' },
];

export default function RelationshipsScreen({ onBack }) {
  const [activeTab, setActiveTab] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [synastryData, setSynastryData] = useState(null);
  const [kidsData, setKidsData] = useState(null);

  const saved = JSON.parse(localStorage.getItem('user_birth_data') || '{}');

  const [pA, setPA] = useState({
    date: saved.date || '1993-04-23',
    time: saved.time || '12:00',
    city: saved.city || '',
    lat: saved.lat || 55.7558,
    lon: saved.lon || 37.6173,
  });

  const [pB, setPB] = useState({
    date: '1995-08-20',
    time: '14:30',
    city: '',
    lat: 55.7558,
    lon: 37.6173,
  });

  const [kid, setKid] = useState({
    name: '',
    date: '2020-06-01',
    time: '10:00',
    gender: 'female',
    city: '',
    lat: 55.7558,
    lon: 37.6173,
  });

  useEffect(() => {
    if (synastryData?.graph_data && window.renderSynastryChart) {
      window.renderSynastryChart(synastryData.graph_data);
    }
  }, [synastryData]);

  const openTool = (id) => {
    setActiveTab(id);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const runSynastry = async () => {
    setLoading(true);
    setError('');
    setSynastryData(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/synastry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          a_date: pA.date, a_time: pA.time, a_lat: Number(pA.lat) || 55.7558, a_lon: Number(pA.lon) || 37.6173,
          b_date: pB.date, b_time: pB.time, b_lat: Number(pB.lat) || 55.7558, b_lon: Number(pB.lon) || 37.6173,
        }),
      });
      if (!res.ok) throw new Error(`Ошибка сервера: ${res.status}`);
      setSynastryData(await res.json());
    } catch (e) {
      setError(e.message || 'Не удалось рассчитать синастрию');
    } finally {
      setLoading(false);
    }
  };

  const runKidsPreview = async () => {
    setLoading(true);
    setError('');
    setKidsData(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/sacred-preview`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: kid.name || 'Малыш', date: kid.date, time: kid.time, gender: kid.gender,
          lat: Number(kid.lat) || 55.7558, lon: Number(kid.lon) || 37.6173,
        }),
      });
      if (!res.ok) throw new Error(`Ошибка сервера: ${res.status}`);
      setKidsData(await res.json());
    } catch (e) {
      setError(e.message || 'Не удалось получить детский гороскоп');
    } finally {
      setLoading(false);
    }
  };
  const crystalGlass = {
    background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.015) 100%)',
    backdropFilter: 'blur(5px)',
    WebkitBackdropFilter: 'blur(5px)',
    borderTop: '1px solid rgba(255, 255, 255, 0.5)',
    borderLeft: '1px solid rgba(255, 255, 255, 0.35)',
    borderRight: '1px solid rgba(255, 255, 255, 0.12)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
    borderRadius: '18px',
    padding: '14px',
    boxShadow: '0 18px 36px -8px rgba(0, 0, 0, 0.65), inset 0 1px 1px rgba(255, 255, 255, 0.42)',
  };

  const field = {
    width: '100%',
    background: 'rgba(13, 10, 22, 0.72)',
    border: '1px solid rgba(226, 194, 117, 0.32)',
    borderRadius: '10px',
    padding: '9px 10px',
    color: '#fff',
    fontSize: '13px',
    boxSizing: 'border-box',
  };

  const goldBtn = {
    width: '100%',
    padding: '12px',
    borderRadius: '12px',
    borderTop: '1px solid rgba(255, 235, 150, 0.75)',
    borderLeft: '1px solid rgba(255, 235, 150, 0.5)',
    borderRight: '1px solid rgba(255, 255, 255, 0.1)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    background: 'linear-gradient(135deg, rgba(255,224,102,0.22), rgba(168,85,247,0.28))',
    color: '#fef08a',
    fontWeight: 700,
    fontSize: '14px',
    cursor: 'pointer',
  };

  return (
    <section style={{ padding: '14px 14px 96px', color: '#fff' }}>
      {!activeTab ? (
        <section>
          <section style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            {onBack && (
              <button onClick={onBack} style={{ ...crystalGlass, padding: '8px 14px', borderRadius: '99px', color: '#ffe066', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                ← Назад
              </button>
            )}
            <strong style={{ fontSize: '19px', color: '#ffe066' }}>❤️ Отношения</strong>
            <span style={{ width: '50px' }} />
          </section>

          <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {TILES.map((t) => (
              <motion.button key={t.id} whileTap={{ scale: 0.96 }} onClick={() => openTool(t.id)} style={{ ...crystalGlass, textAlign: 'left', cursor: 'pointer' }}>
                <span style={{ fontSize: '22px', display: 'block', marginBottom: '4px' }}>{t.icon}</span>
                <strong style={{ fontSize: '14px', color: '#fff', display: 'block' }}>{t.title}</strong>
                <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.72)' }}>{t.sub}</span>
              </motion.button>
            ))}
          </section>
        </section>
      ) : (
        <section>
          <button onClick={() => { setActiveTab(null); setError(''); }} style={{ ...crystalGlass, width: '100%', padding: '11px', marginBottom: '12px', color: '#ffe066', fontWeight: 700, fontSize: '13.5px', cursor: 'pointer' }}>
            ← Все инструменты раздела
          </button>

          {error && <section style={{ ...crystalGlass, borderColor: 'rgba(248,113,113,0.6)', color: '#fecaca', fontSize: '13px', marginBottom: '12px' }}>{error}</section>}

          {activeTab === 'synastry' && (
            <section style={{ ...crystalGlass, position: 'relative', zIndex: 20 }}>
              <section style={{ padding: '12px', borderRadius: '14px', background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(56,189,248,0.3)', marginBottom: '12px', position: 'relative', zIndex: 25 }}>
                <strong style={{ fontSize: '13.5px', color: '#7dd3fc', display: 'block', marginBottom: '8px' }}>♂️ Партнёр А</strong>
                <PersonPresetSelector label="✨ Подставить для Партнёра А:" onSelect={(p) => setPA({ ...pA, ...p })} />
                <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                  <input type="date" value={pA.date} onChange={(e) => setPA({ ...pA, date: e.target.value })} style={field} />
                  <input type="time" value={pA.time} onChange={(e) => setPA({ ...pA, time: e.target.value })} style={field} />
                </section>
                <CityAutocompleteInput value={pA.city} placeholder="Город рождения А (начните вводить)" onChange={(val) => setPA({ ...pA, city: val })} onSelectCity={({ city, lat, lon }) => setPA({ ...pA, city, lat, lon })} />
              </section>

              <section style={{ padding: '12px', borderRadius: '14px', background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(244,114,182,0.3)', marginBottom: '12px', position: 'relative', zIndex: 15 }}>
                <strong style={{ fontSize: '13.5px', color: '#f9a8d4', display: 'block', marginBottom: '8px' }}>♀️ Партнёр Б</strong>
                <PersonPresetSelector label="✨ Подставить для Партнёра Б:" onSelect={(p) => setPB({ ...pB, ...p })} />
                <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                  <input type="date" value={pB.date} onChange={(e) => setPB({ ...pB, date: e.target.value })} style={field} />
                  <input type="time" value={pB.time} onChange={(e) => setPB({ ...pB, time: e.target.value })} style={field} />
                </section>
                <CityAutocompleteInput value={pB.city} placeholder="Город рождения Б (начните вводить)" onChange={(val) => setPB({ ...pB, city: val })} onSelectCity={({ city, lat, lon }) => setPB({ ...pB, city, lat, lon })} />
              </section>

              <button onClick={runSynastry} disabled={loading} style={goldBtn}>
                {loading ? '✨ Сплетаю орбиты...' : '💞 Рассчитать Синастрию'}
              </button>

              {synastryData && (
                <section style={{ marginTop: '14px' }}>
                  <section id="synastry-svg-container" style={{ width: '100%', maxWidth: '330px', margin: '0 auto 12px' }} />
                  {Array.isArray(synastryData.top_events) && synastryData.top_events.map((ev, i) => (
                    <section key={i} style={{ padding: '10px', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', marginBottom: '8px', fontSize: '13.5px', lineHeight: 1.55 }}>
                      <strong style={{ color: '#ffe066', display: 'block', marginBottom: '4px' }}>⚡ {ev.planet} ➔ {ev.target}</strong>
                      <p style={{ margin: 0 }}>{ev.text}</p>
                    </section>
                  ))}
                </section>
              )}
            </section>
          )}

          {activeTab === 'kids' && (
            <section style={{ ...crystalGlass, position: 'relative', zIndex: 20 }}>
              <PersonPresetSelector label="✨ Выбрать из Круга Близких:" onSelect={(p) => setKid({ ...kid, name: p.name, date: p.date, time: p.time, city: p.city, lat: p.lat, lon: p.lon })} />
              <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                <input type="text" placeholder="Имя ребёнка" value={kid.name} onChange={(e) => setKid({ ...kid, name: e.target.value })} style={field} />
                <select value={kid.gender} onChange={(e) => setKid({ ...kid, gender: e.target.value })} style={field}>
                  <option value="female" style={{ color: '#000' }}>Девочка</option>
                  <option value="male" style={{ color: '#000' }}>Мальчик</option>
                </select>
                <input type="date" value={kid.date} onChange={(e) => setKid({ ...kid, date: e.target.value })} style={field} />
                <input type="time" value={kid.time} onChange={(e) => setKid({ ...kid, time: e.target.value })} style={field} />
              </section>
              <section style={{ marginBottom: '12px' }}>
                <CityAutocompleteInput value={kid.city} placeholder="Город рождения ребёнка" onChange={(val) => setKid({ ...kid, city: val })} onSelectCity={({ city, lat, lon }) => setKid({ ...kid, city, lat, lon })} />
              </section>
              <button onClick={runKidsPreview} disabled={loading} style={goldBtn}>
                {loading ? '✨ Читаю звёзды...' : '🌟 Раскрыть карту ребёнка'}
              </button>
              {kidsData && (
                <section style={{ marginTop: '14px', fontSize: '14px', lineHeight: 1.55 }} dangerouslySetInnerHTML={{ __html: kidsData.teasers?.kids || kidsData.html || '' }} />
              )}
            </section>
          )}
        </section>
      )}
    </section>
  );
}
