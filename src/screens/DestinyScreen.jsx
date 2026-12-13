import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { API_BASE } from '../config/api';
import PersonPresetSelector from '../components/shared/PersonPresetSelector';
import CityAutocompleteInput from '../components/shared/CityAutocompleteInput';
import { showRewardedAd } from '../utils/adsgram';

const glassCard = {
  background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.015) 100%)',
  backdropFilter: 'blur(5px)',
  WebkitBackdropFilter: 'blur(5px)',
  borderTop: '1px solid rgba(255, 255, 255, 0.52)',
  borderLeft: '1px solid rgba(255, 255, 255, 0.38)',
  borderRight: '1px solid rgba(255, 255, 255, 0.12)',
  borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
  borderRadius: '18px',
  padding: '15px',
  boxShadow: '0 18px 36px -8px rgba(0, 0, 0, 0.65), inset 0 1px 1px rgba(255, 255, 255, 0.45)',
};

const inputStyle = {
  background: 'rgba(13, 10, 22, 0.72)',
  border: '1px solid rgba(226, 194, 117, 0.35)',
  borderRadius: '10px',
  padding: '9px 10px',
  color: '#fff',
  fontSize: '13px',
  width: '100%',
  boxSizing: 'border-box',
  outline: 'none',
};

const goldBtn = {
  width: '100%',
  padding: '12px',
  borderRadius: '12px',
  borderTop: '1px solid rgba(255, 235, 150, 0.75)',
  borderLeft: '1px solid rgba(255, 235, 150, 0.5)',
  borderRight: '1px solid rgba(255, 255, 255, 0.1)',
  borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
  background: 'linear-gradient(135deg, rgba(255,224,102,0.24), rgba(168,85,247,0.3))',
  color: '#fef08a',
  fontWeight: 700,
  fontSize: '14px',
  cursor: 'pointer',
};

const TABS = [
  { id: 'natal', icon: '🪐', title: 'Натальная карта', sub: 'Радикс, планеты, дома и синтез' },
  { id: 'matrix', icon: '⚜️', title: 'Матрица Судьбы', sub: 'Октаграмма, арканы личности и рода' },
  { id: 'solar', icon: '☀️', title: 'Соляр на год', sub: 'Прогноз и 12 сакральных дней' },
  { id: 'transit', icon: '⚡', title: 'Личные транзиты', sub: 'Влияние планет на сегодня' },
  { id: 'bazi', icon: '🧧', title: 'Ба Цзы (Столпы)', sub: 'Восточный сплав сути и удачи' },
  { id: 'finance', icon: '💼', title: 'Финансовый код', sub: 'Стратегия капитала и профориентация' },
  { id: 'karma', icon: '🌀', title: 'Кармический паспорт', sub: 'Лунные Узлы Раху/Кету и Лилит' },
];

export default function DestinyScreen() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(() => {
    try {
      const prof = JSON.parse(localStorage.getItem('user_birth_data') || 'null');
      if (prof?.date) {
        return { date: prof.date, time: prof.time || '12:00', gender: prof.gender || 'woman', city: prof.city || 'Москва', lat: prof.lat || 55.7558, lon: prof.lon || 37.6173 };
      }
      const saved = JSON.parse(localStorage.getItem('destinyForm') || 'null');
      if (saved) return { city: '', lat: 55.7558, lon: 37.6173, ...saved };
    } catch (e) {}
        return { date: '1993-04-23', time: '12:00', gender: 'woman', city: '', lat: '', lon: '' };

  });

  const [activeTab, setActiveTab] = useState(null);
  const [step, setStep] = useState('form');
  const [loading, setLoading] = useState(false);
  const [adSec, setAdSec] = useState(0);
  const [unlocked, setUnlocked] = useState({});
  const [openChapter, setOpenChapter] = useState(null);

  const [natalData, setNatalData] = useState(null);
  const [natalGraph, setNatalGraph] = useState(null);
  const [matrixPkg, setMatrixPkg] = useState('base');
  const [matrixHtml, setMatrixHtml] = useState('');
  const [solarData, setSolarData] = useState(null);
  const [transitEvents, setTransitEvents] = useState([]);
  const [transitGraph, setTransitGraph] = useState(null);
  const [baziPkg, setBaziPkg] = useState('base');
  const [baziHtml, setBaziHtml] = useState('');
  const [sacredData, setSacredData] = useState(null);
  useEffect(() => {
    localStorage.setItem('destinyForm', JSON.stringify(formData));
  }, [formData]);

  useEffect(() => {
    if (step !== 'result') return;
    if (activeTab === 'natal' && natalGraph && window.renderNatalChart) {
      window.renderNatalChart(natalGraph);
    }
    if (activeTab === 'transit' && transitGraph && window.renderTransitChart) {
      window.renderTransitChart(transitGraph, new Date().toISOString().split('T')[0]);
    }
    if (activeTab === 'matrix' && window.renderMatrixChart) {
      const [y, m, d] = (formData.date || '1993-04-23').split('-').map(Number);
      window.renderMatrixChart(d, m, y);
    }
  }, [step, activeTab, natalGraph, transitGraph, formData.date]);

  const openTool = (tabId) => {
    setActiveTab(tabId);
    setStep('form');
    setOpenChapter(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const unlockWithAd = async (key, afterFn) => {
    if (unlocked[key]) {
      if (afterFn) afterFn();
      return;
    }
    const uid = window.Telegram?.WebApp?.initDataUnsafe?.user?.id || Number(localStorage.getItem('grimoire_guest_id') || 0);
    await showRewardedAd({
      userId: uid,
      adFree: false,
      onProgress: (s) => setAdSec(s),
      onComplete: () => {
        setUnlocked((prev) => ({ ...prev, [key]: true }));
        if (afterFn) afterFn();
      },
    });
  };

  const runCalculation = async (pkgOverride = null) => {
    setLoading(true);
    setStep('result');
    const lat = Number(formData.lat) || 55.7558;
    const lon = Number(formData.lon) || 37.6173;

    try {
      if (activeTab === 'natal') {
        const res = await fetch(`${API_BASE}/api/v1/natal`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ date: formData.date, time: formData.time, gender: formData.gender, lat, lon }),
        });
        const data = await res.json();
        setNatalData(data?.manuscript || null);
        setNatalGraph(data?.graph_data || null);
        setOpenChapter('ch1');
      } else if (activeTab === 'matrix') {
        const pkg = pkgOverride || matrixPkg;
        setMatrixPkg(pkg);
        const res = await fetch(`${API_BASE}/api/v1/matrix/${pkg}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ date: formData.date, gender: formData.gender }),
        });
        const data = await res.json();
        setMatrixHtml(data?.html || '');
      } else if (activeTab === 'solar') {
        const res = await fetch(`${API_BASE}/api/v1/solar/pro-preview`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ date: formData.date, time: formData.time, gender: formData.gender, lat, lon, year: new Date().getFullYear() }),
        });
        const data = await res.json();
        setSolarData(data?.chapters || null);
        setOpenChapter('s1');
      } else if (activeTab === 'transit') {
        const todayStr = new Date().toISOString().split('T')[0];
        const res = await fetch(`${API_BASE}/api/v1/transit`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ natal_date: formData.date, natal_time: formData.time, transit_date: todayStr, gender: formData.gender, lat, lon }),
        });
        const data = await res.json();
        setTransitEvents(data?.top_events || []);
        setTransitGraph(data?.graph_data || null);
      } else if (activeTab === 'bazi') {
        const pkg = pkgOverride || baziPkg;
        setBaziPkg(pkg);
        const age = new Date().getFullYear() - (Number((formData.date || '1993').split('-')[0]) || 1993);
        const res = await fetch(`${API_BASE}/api/v1/bazi/${pkg}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ birth_date: formData.date, birth_time: formData.time, gender: formData.gender, current_age: age }),
        });
        const data = await res.json();
        setBaziHtml(data?.html || data?.data || '');
      } else if (activeTab === 'finance' || activeTab === 'karma') {
        const res = await fetch(`${API_BASE}/api/v1/sacred-preview`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ date: formData.date, time: formData.time, gender: formData.gender, lat, lon }),
        });
        setSacredData(await res.json());
      }
    } catch (err) {
      console.error('Ошибка расчёта:', err);
    } finally {
      setLoading(false);
    }
  };

  const downloadPdf = async (endpoint, payload) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data?.url) {
        const fullUrl = data.url.startsWith('http') ? data.url : `${API_BASE}${data.url}`;
        if (window.Telegram?.WebApp?.openLink) window.Telegram.WebApp.openLink(fullUrl);
        else window.open(fullUrl, '_blank');
      }
    } catch (e) {} finally {
      setLoading(false);
    }
  };
  const currentMeta = TABS.find((t) => t.id === activeTab);
  const needsCity = ['natal', 'solar', 'transit', 'finance', 'karma'].includes(activeTab);
  const needsTime = activeTab !== 'matrix';

  const renderChapterCard = (key, title, sub, isFree, htmlBody) => {
    const isOpen = openChapter === key;
    const isUnlocked = isFree || unlocked[key];
    return (
      <section style={{ ...glassCard, marginBottom: '10px', borderColor: isUnlocked ? 'rgba(52,211,153,0.4)' : 'rgba(167,139,250,0.35)' }}>
        <section
          onClick={() => {
            if (isUnlocked) setOpenChapter(isOpen ? null : key);
            else unlockWithAd(key, () => setOpenChapter(key));
          }}
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
        >
          <section>
            <strong style={{ color: '#ffe066', fontSize: '14px', display: 'block' }}>{title}</strong>
            <span style={{ color: '#cbd5e1', fontSize: '11.5px' }}>{sub}</span>
          </section>
          <span style={{ padding: '5px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: 700, whiteSpace: 'nowrap', border: isUnlocked ? '1px solid #34d399' : '1px solid #a78bfa', color: isUnlocked ? '#34d399' : '#e9d5ff', background: 'rgba(0,0,0,0.35)' }}>
            {isUnlocked ? (isOpen ? 'Свернуть ▲' : 'ОТКРЫТО') : '🎬 За рекламу'}
          </span>
        </section>
        {isOpen && htmlBody && (
          <section style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px dashed rgba(226,194,117,0.25)', fontSize: '14px', lineHeight: 1.6 }} dangerouslySetInnerHTML={{ __html: htmlBody }} />
        )}
      </section>
    );
  };

  return (
    <section style={{ minHeight: '100vh', padding: '14px 14px 96px', color: '#f3e8ff' }}>
      {adSec > 0 && (
        <section style={{ ...glassCard, position: 'fixed', top: '54px', left: '14px', right: '14px', zIndex: 99, textAlign: 'center', borderColor: '#ffe066', color: '#fef08a', fontWeight: 700 }}>
          📺 Трансляция эфира: осталось {adSec} сек...
        </section>
      )}

      {!activeTab ? (
        <section>
          <section style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <button onClick={() => navigate('/')} style={{ ...glassCard, padding: '8px 14px', borderRadius: '99px', color: '#ffe066', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}>← Назад</button>
            <strong style={{ fontSize: '18px', color: '#ffe066' }}>🧭 Астропроцессор</strong>
            <span style={{ width: '50px' }} />
          </section>
          <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {TABS.map((t, idx) => (
              <motion.section key={t.id} whileTap={{ scale: 0.96 }} onClick={() => openTool(t.id)} style={{ ...glassCard, gridColumn: idx === 0 ? '1 / -1' : 'auto', cursor: 'pointer' }}>
                <strong style={{ fontSize: '14.5px', color: '#fff', display: 'block', marginBottom: '3px' }}>{t.icon} {t.title}</strong>
                <span style={{ fontSize: '11px', color: 'rgba(243, 232, 255, 0.72)' }}>{t.sub}</span>
              </motion.section>
            ))}
          </section>
        </section>
      ) : (
        <section>
          <button onClick={() => setActiveTab(null)} style={{ ...glassCard, width: '100%', padding: '11px', marginBottom: '12px', color: '#ffe066', fontWeight: 700, fontSize: '13.5px', cursor: 'pointer' }}>
            ← Все инструменты раздела
          </button>

          {step === 'form' ? (
            <section style={{ ...glassCard, position: 'relative', zIndex: 20 }}>
              <strong style={{ fontSize: '16px', color: '#ffe066', display: 'block', marginBottom: '10px' }}>{currentMeta?.icon} {currentMeta?.title}</strong>
              <PersonPresetSelector
                label="✨ Выбрать из сохранённых:"
                onSelect={(p) => setFormData({ ...formData, date: p.date, time: p.time, gender: p.gender, city: p.city, lat: p.lat, lon: p.lon })}
              />
              <section style={{ display: 'grid', gridTemplateColumns: needsTime ? '1fr 1fr 1fr' : '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                <input type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} style={inputStyle} />
                {needsTime && <input type="time" value={formData.time} onChange={(e) => setFormData({ ...formData, time: e.target.value })} style={inputStyle} />}
                <select value={formData.gender} onChange={(e) => setFormData({ ...formData, gender: e.target.value })} style={inputStyle}>
                  <option value="woman" style={{ background: '#120d1d' }}>Женщина ♀️</option>
                  <option value="man" style={{ background: '#120d1d' }}>Мужчина ♂️</option>
                </select>
              </section>
              {needsCity && (
                <>
                  <section style={{ marginBottom: '8px' }}>
                    <CityAutocompleteInput
                      value={formData.city}
                      onChange={(val) => setFormData({ ...formData, city: val })}
                      onSelectCity={({ city, lat, lon }) => setFormData({ ...formData, city, lat, lon })}
                    />
                  </section>
                  <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
                    <input type="number" step="0.0001" value={formData.lat} onChange={(e) => setFormData({ ...formData, lat: e.target.value })} placeholder="Широта" style={inputStyle} />
                    <input type="number" step="0.0001" value={formData.lon} onChange={(e) => setFormData({ ...formData, lon: e.target.value })} placeholder="Долгота" style={inputStyle} />
                  </section>
                </>
              )}
              <button onClick={() => runCalculation()} disabled={loading} style={goldBtn}>
                {loading ? '✨ Считываю сферы...' : '✧ Рассчитать Карту ✧'}
              </button>
            </section>
          ) : (
            <section>
              <section style={{ ...glassCard, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', padding: '10px 14px' }}>
                <span style={{ fontSize: '12.5px', color: '#fef08a' }}>{formData.date} • {formData.city}</span>
                <button onClick={() => setStep('form')} style={{ background: 'none', border: '1px solid #ffe066', borderRadius: '8px', color: '#ffe066', padding: '4px 10px', fontSize: '12px', cursor: 'pointer' }}>✎ Изменить</button>
              </section>

              {loading ? (
                <p style={{ textAlign: 'center', padding: '28px', color: '#ffe066' }}>✨ Астропроцессор вычисляет координаты...</p>
              ) : (
                <section>
                  {activeTab === 'natal' && natalData && (
                    <section>
                      <section id="natal-svg-container" style={{ width: '100%', maxWidth: '330px', margin: '0 auto 14px' }} />
                      {renderChapterCard('ch1', '🌞 Глава I. Ядро Личности и Знаки', 'Солнце, Луна, Асцендент и планеты', true, natalData.chapter1)}
                      {renderChapterCard('ch2', '🏛️ Глава II. Космический Паспорт Домов', '12 сфер жизни, финансы и карьера', false, natalData.chapter2)}
                      {renderChapterCard('ch3', '🔮 Глава III. Астральное Противоядие', 'Глубинный синтез стихий и ключи силы', false, natalData.chapter3)}
                      <button onClick={() => downloadPdf('/api/v1/natal/download-pdf', { date: formData.date, time: formData.time, gender: formData.gender, lat: Number(formData.lat), lon: Number(formData.lon), tz_offset: 3 })} style={{ ...goldBtn, marginTop: '6px' }}>
                        📜 Скачать Полный Натальный Манускрипт (PDF) • -25 💎
                      </button>
                    </section>
                  )}

                  {activeTab === 'matrix' && (
                    <section>
                      <section id="matrix-svg-container" style={{ width: '100%', maxWidth: '300px', margin: '0 auto 12px' }} />
                      <section style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
                        {[['base', 'Личность', true], ['material', '🎬 Деньги и Род', false], ['chronos', '🎬 Хронос', false]].map(([id, lbl, free]) => (
                          <button key={id} onClick={() => (free || unlocked[`m_${id}`] ? runCalculation(id) : unlockWithAd(`m_${id}`, () => runCalculation(id)))} style={{ flex: 1, padding: '8px', borderRadius: '10px', cursor: 'pointer', fontWeight: 700, fontSize: '11.5px', border: matrixPkg === id ? '1px solid #ffe066' : '1px solid rgba(255,255,255,0.15)', background: matrixPkg === id ? 'rgba(255,224,102,0.18)' : 'rgba(255,255,255,0.04)', color: matrixPkg === id ? '#ffe066' : '#cbd5e1' }}>
                            {lbl}
                          </button>
                        ))}
                      </section>
                      <section style={glassCard} dangerouslySetInnerHTML={{ __html: matrixHtml }} />
                      <button onClick={() => downloadPdf('/api/v1/matrix/download-pdf', { date: formData.date, gender: formData.gender, package_id: matrixPkg === 'base' ? 1 : matrixPkg === 'material' ? 2 : 3 })} style={{ ...goldBtn, marginTop: '10px' }}>
                        📜 Скачать Манускрипт Матрицы (PDF)
                      </button>
                    </section>
                  )}

                  {activeTab === 'solar' && solarData && (
                    <section>
                      {renderChapterCard('s1', '☀️ Часть I. Главный Вектор Года', 'Солярный Асцендент и Солнце', true, solarData.ch1)}
                      {renderChapterCard('s2', '🏛️ Часть II. Дома и События Года', 'Карьера, отношения и финансы', false, solarData.ch2)}
                      {renderChapterCard('s3', '🕯️ Часть III. 12 Сакральных Дней', 'Ритуал закладки программы года', false, solarData.ch3)}
                    </section>
                  )}

                  {activeTab === 'transit' && (
                    <section>
                      <section id="transit-svg-container" style={{ width: '100%', maxWidth: '330px', margin: '0 auto 14px' }} />
                      {transitEvents.map((ev, i) => (
                        <section key={i} style={{ ...glassCard, marginBottom: '8px' }}>
                          <strong style={{ color: '#ffe066', fontSize: '13px', display: 'block', marginBottom: '4px' }}>
                            ⚡ {ev.planet} ➔ {ev.target || 'Небо'}
                          </strong>
                          <p style={{ margin: 0, fontSize: '13.5px', lineHeight: 1.55 }}>{ev.text}</p>
                        </section>
                      ))}
                    </section>
                  )}

                  {activeTab === 'bazi' && (
                    <section>
                      <section style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
                        {[['base', 'Суть', true], ['assets', '🎬 Дела и Карьера', false], ['chronos', '🎬 Хронос', false]].map(([id, lbl, free]) => (
                          <button key={id} onClick={() => (free || unlocked[`b_${id}`] ? runCalculation(id) : unlockWithAd(`b_${id}`, () => runCalculation(id)))} style={{ flex: 1, padding: '8px', borderRadius: '10px', cursor: 'pointer', fontWeight: 700, fontSize: '11.5px', border: baziPkg === id ? '1px solid #ffe066' : '1px solid rgba(255,255,255,0.15)', background: baziPkg === id ? 'rgba(255,224,102,0.18)' : 'rgba(255,255,255,0.04)', color: baziPkg === id ? '#ffe066' : '#cbd5e1' }}>
                            {lbl}
                          </button>
                        ))}
                      </section>
                      <section style={glassCard} dangerouslySetInnerHTML={{ __html: baziHtml }} />
                    </section>
                  )}

                  {(activeTab === 'finance' || activeTab === 'karma') && sacredData && (
                    <section style={glassCard}>
                      <section dangerouslySetInnerHTML={{ __html: (activeTab === 'finance' ? sacredData.teasers?.finance : sacredData.teasers?.karma) || '' }} />
                    </section>
                  )}
                </section>
              )}
            </section>
          )}
        </section>
      )}
    </section>
  );
}
