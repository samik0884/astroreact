import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { API_BASE } from '../config/api';
import PersonPresetSelector from '../components/shared/PersonPresetSelector';
import CityAutocompleteInput from '../components/shared/CityAutocompleteInput';

const TILES = [
  { id: 'synastry', title: 'Синастрия', sub: 'Наложение двух Радиксов и аспекты', icon: '💞' },
  { id: 'kids', title: 'Детский гороскоп', sub: 'Таланты, характер и сказка судьбы', icon: '🌟' },
];

export default function RelationshipsScreen({ onBack }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');

  const [activeTab, setActiveTab] = useState(initialTab || null);
  const [step, setStep] = useState('form');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pdfMsg, setPdfMsg] = useState('');
  const [openAspectIdx, setOpenAspectIdx] = useState(null);
  const [synastryData, setSynastryData] = useState(null);
  const [kidsData, setKidsData] = useState(null);

  const saved = JSON.parse(localStorage.getItem('user_birth_data') || '{}');

  const [pA, setPA] = useState({
    name: saved.name || 'Партнёр А',
    date: saved.date || '1993-04-23',
    time: saved.time || '12:00',
    city: saved.city || '',
    lat: saved.lat || 55.7558,
    lon: saved.lon || 37.6173,
  });

  const [pB, setPB] = useState({
    name: 'Партнёр Б',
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
    const qTab = searchParams.get('tab');
    if (qTab) {
      setActiveTab(qTab);
      setStep('form');
    }
  }, [searchParams]);

  useEffect(() => {
    if (step === 'result' && synastryData?.graph_data && window.renderSynastryChart) {
      window.renderSynastryChart(synastryData.graph_data);
    }
  }, [step, synastryData]);

  const getUserId = () => window.Telegram?.WebApp?.initDataUnsafe?.user?.id || Number(localStorage.getItem('grimoire_guest_id') || 0);

  const openTool = (id) => {
    setActiveTab(id);
    setStep('form');
    setError('');
    setPdfMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToList = () => {
    if (initialTab) {
      navigate('/destiny');
      return;
    }
    setActiveTab(null);
    setStep('form');
    setError('');
    setPdfMsg('');
    setSearchParams({});
  };

  const runSynastry = async () => {
    setLoading(true);
    setError('');
    setPdfMsg('');
    setSynastryData(null);
    setOpenAspectIdx(null);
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
      setStep('result');
    } catch (e) {
      setError(e.message || 'Не удалось рассчитать синастрию');
    } finally {
      setLoading(false);
    }
  };

  const runKidsPreview = async () => {
    setLoading(true);
    setError('');
    setPdfMsg('');
    setKidsData(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/sacred-preview`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: kid.date, time: kid.time, gender: kid.gender === 'male' ? 'man' : 'woman',

          lat: Number(kid.lat) || 55.7558, lon: Number(kid.lon) || 37.6173,
        }),
      });
      if (!res.ok) throw new Error(`Ошибка сервера: ${res.status}`);
      setKidsData(await res.json());
      setStep('result');
    } catch (e) {
      setError(e.message || 'Не удалось получить детский гороскоп');
    } finally {
      setLoading(false);
    }
  };

  const downloadPdf = async (endpoint, payload, cost, title) => {
    setLoading(true);
    setPdfMsg('⏳ Сборка и переплёт PDF-манускрипта...');
    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, user_id: getUserId(), cost, title }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPdfMsg(`⚠️ ${data?.detail || 'Недостаточно кристаллов или ошибка сервера'}`);
        return;
      }
      if (data?.url) {
        setPdfMsg('✅ Книга готова! Открываем файл...');
        const fullUrl = data.url.startsWith('http') ? data.url : `${API_BASE}${data.url}`;
        if (window.Telegram?.WebApp?.openLink) window.Telegram.WebApp.openLink(fullUrl);
        else window.open(fullUrl, '_blank');
      }
    } catch (e) {
      setPdfMsg('⚠️ Ошибка соединения при создании PDF');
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
          <button onClick={handleBackToList} style={{ ...crystalGlass, width: '100%', padding: '11px', marginBottom: '12px', color: '#ffe066', fontWeight: 700, fontSize: '13.5px', cursor: 'pointer' }}>
            ← Все инструменты раздела
          </button>

          {error && <section style={{ ...crystalGlass, borderColor: 'rgba(248,113,113,0.6)', color: '#fecaca', fontSize: '13px', marginBottom: '12px' }}>{error}</section>}
          {pdfMsg && <p style={{ textAlign: 'center', fontSize: '13px', color: '#6ee7b7', marginBottom: '10px' }}>{pdfMsg}</p>}

          {activeTab === 'synastry' && (
            step === 'form' ? (
              <section style={{ ...crystalGlass, position: 'relative', zIndex: 20 }}>
                <section style={{ padding: '12px', borderRadius: '14px', background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(56,189,248,0.3)', marginBottom: '12px', position: 'relative', zIndex: 25 }}>
                  <strong style={{ fontSize: '13.5px', color: '#7dd3fc', display: 'block', marginBottom: '8px' }}>♂️ Партнёр А</strong>
                  <PersonPresetSelector label="✨ Подставить для Партнёра А:" onSelect={(p) => setPA({ ...pA, ...p, city: p.city || '' })} />
                  <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                    <input type="date" value={pA.date} onChange={(e) => setPA({ ...pA, date: e.target.value })} style={field} />
                    <input type="time" value={pA.time} onChange={(e) => setPA({ ...pA, time: e.target.value })} style={field} />
                  </section>
                  <CityAutocompleteInput value={pA.city} placeholder="Город рождения А (начните вводить)" onChange={(val) => setPA({ ...pA, city: val })} onSelectCity={({ city, lat, lon }) => setPA({ ...pA, city, lat, lon })} />
                </section>

                <section style={{ padding: '12px', borderRadius: '14px', background: 'rgba(0,0,0,0.25)', border: '1px solid rgba(244,114,182,0.3)', marginBottom: '12px', position: 'relative', zIndex: 15 }}>
                  <strong style={{ fontSize: '13.5px', color: '#f9a8d4', display: 'block', marginBottom: '8px' }}>♀️ Партнёр Б</strong>
                  <PersonPresetSelector label="✨ Подставить для Партнёра Б:" onSelect={(p) => setPB({ ...pB, ...p, city: p.city || '' })} />
                  <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                    <input type="date" value={pB.date} onChange={(e) => setPB({ ...pB, date: e.target.value })} style={field} />
                    <input type="time" value={pB.time} onChange={(e) => setPB({ ...pB, time: e.target.value })} style={field} />
                  </section>
                  <CityAutocompleteInput value={pB.city} placeholder="Город рождения Б (начните вводить)" onChange={(val) => setPB({ ...pB, city: val })} onSelectCity={({ city, lat, lon }) => setPB({ ...pB, city, lat, lon })} />
                </section>

                <button onClick={runSynastry} disabled={loading} style={goldBtn}>
                  {loading ? '✨ Сплетаю орбиты...' : '💞 Рассчитать Синастрию'}
                </button>
              </section>
            ) : (
              <section>
                <section style={{ ...crystalGlass, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', padding: '10px 14px' }}>
                  <span style={{ fontSize: '12.5px', color: '#fef08a' }}>💞 {pA.date} + {pB.date}</span>
                  <button onClick={() => setStep('form')} style={{ background: 'none', border: '1px solid #ffe066', borderRadius: '8px', color: '#ffe066', padding: '4px 10px', fontSize: '12px', cursor: 'pointer' }}>✎ Изменить</button>
                </section>

                {synastryData && (
                  <section>
                    <section id="synastry-svg-container" style={{ width: '100%', maxWidth: '330px', margin: '0 auto 12px' }} />
                    <section
                      style={{
                      ...crystalGlass,
                      padding: '10px 12px',
                      marginBottom: '12px',
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'center',
                      gap: '10px 16px',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  >
                    <span style={{ color: '#ffe066' }}>☉ Ядро А ♂️</span>
                    <span style={{ color: '#d8b4fe' }}>🔮 Орбита Б ♀️</span>
                    <span style={{ color: '#ffe066' }}>— Гармония</span>
                    <span style={{ color: '#f87171' }}>- - Вызов</span>
                  </section>

                    {Array.isArray(synastryData.top_events) && synastryData.top_events.map((ev, i) => {
                      const isOpen = openAspectIdx === i;
                      return (
                        <section key={i} onClick={() => setOpenAspectIdx(isOpen ? null : i)} style={{ ...crystalGlass, marginBottom: '8px', cursor: 'pointer' }}>
                          <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: 0 }}>
                            <strong style={{ color: '#ffe066', fontSize: '13.5px' }}>⚡ {ev.planet} ➔ {ev.target}</strong>
                            <span style={{ color: '#a78bfa', fontSize: '12px', fontWeight: 700 }}>{isOpen ? '▲' : '▼'}</span>
                          </p>
                          {isOpen && <p style={{ margin: '10px 0 0', paddingTop: '10px', borderTop: '1px dashed rgba(226,194,117,0.25)', fontSize: '13.5px', lineHeight: 1.55 }}>{ev.text}</p>}
                        </section>
                      );
                    })}
                    <button
                      onClick={() => downloadPdf('/api/v1/synastry/download-pdf', {
                        partner1_name: pA.name || 'Партнёр А', partner2_name: pB.name || 'Партнёр Б',
                        sun_sign_1: (synastryData.partner1?.sun || 'aries').toLowerCase(),
                        sun_sign_2: (synastryData.partner2?.sun || 'taurus').toLowerCase(),
                        moon_sign_1: (synastryData.partner1?.moon || 'gemini').toLowerCase(),
                        moon_sign_2: (synastryData.partner2?.moon || 'cancer').toLowerCase(),
                        mars_sign_1: (synastryData.partner1?.mars || 'leo').toLowerCase(),
                        venus_sign_1: (synastryData.partner1?.venus || 'virgo').toLowerCase(),
                        mercury_sign_1: (synastryData.partner1?.mercury || 'libra').toLowerCase(),
                        mars_sign_2: (synastryData.partner2?.mars || 'scorpio').toLowerCase(),
                        venus_sign_2: (synastryData.partner2?.venus || 'sagittarius').toLowerCase(),
                        mercury_sign_2: (synastryData.partner2?.mercury || 'capricorn').toLowerCase(),
                      }, 75, 'Книга Совместимости (Синастрия)')}
                      style={{ ...goldBtn, marginTop: '6px' }}
                    >
                      💞 Скачать Книгу Совместимости (PDF) • 75 💎
                    </button>
                  </section>
                )}
              </section>
            )
          )}

          {activeTab === 'kids' && (
            step === 'form' ? (
              <section style={{ ...crystalGlass, position: 'relative', zIndex: 20 }}>
                <PersonPresetSelector label="✨ Выбрать из Круга Близких:" onSelect={(p) => setKid({ ...kid, name: p.name, date: p.date, time: p.time, city: p.city || '', lat: p.lat, lon: p.lon })} />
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
              </section>
            ) : (
              <section>
                <section style={{ ...crystalGlass, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', padding: '10px 14px' }}>
                  <span style={{ fontSize: '12.5px', color: '#fef08a' }}>🌟 {kid.name || 'Ребёнок'} • {kid.date}</span>
                  <button onClick={() => setStep('form')} style={{ background: 'none', border: '1px solid #ffe066', borderRadius: '8px', color: '#ffe066', padding: '4px 10px', fontSize: '12px', cursor: 'pointer' }}>✎ Изменить</button>
                </section>

                {kidsData && (
                  <section>
                    <section style={{ ...crystalGlass, marginBottom: '10px', fontSize: '14px', lineHeight: 1.55 }} dangerouslySetInnerHTML={{ __html: kidsData.teasers?.kids || kidsData.html || '' }} />
                    <button
                      onClick={() => downloadPdf('/api/v1/kids/download-pdf', {
                        date: kid.date, time: kid.time, gender: kid.gender === 'male' ? 'man' : 'woman',
                        lat: Number(kid.lat) || 55.7558, lon: Number(kid.lon) || 37.6173, tz_offset: 3,
                      }, 55, 'Детский Астро-Путеводитель')}
                      style={goldBtn}
                    >
                      🧸 Скачать Детский Астро-Путеводитель (PDF) • 55 💎
                    </button>
                  </section>
                )}
              </section>
            )
          )}
        </section>
      )}
    </section>
  );
}
