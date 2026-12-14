import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { API_BASE } from '../config/api';
import PersonPresetSelector from '../components/shared/PersonPresetSelector';
import CityAutocompleteInput from '../components/shared/CityAutocompleteInput';
import MatrixOctagramSvg from '../components/MatrixOctagramSvg';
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

export default function DestinyScreen({ isClassic = false }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(() => {
    try {
      const prof = JSON.parse(localStorage.getItem('user_birth_data') || 'null');
      if (prof?.date) {
        return { date: prof.date, time: prof.time || '12:00', gender: prof.gender || 'woman', city: prof.city || '', lat: prof.lat || 55.7558, lon: prof.lon || 37.6173 };
      }
      const saved = JSON.parse(localStorage.getItem('destinyForm') || 'null');
      if (saved) return { city: '', lat: 55.7558, lon: 37.6173, ...saved };
    } catch (e) {}
    return { date: '1993-04-23', time: '12:00', gender: 'woman', city: '', lat: 55.7558, lon: 37.6173 };
  });

  const [activeTab, setActiveTab] = useState(null);
  const [step, setStep] = useState('form');
  const [loading, setLoading] = useState(false);
  const [adSec, setAdSec] = useState(0);
  const [unlocked, setUnlocked] = useState({});
  const [openChapter, setOpenChapter] = useState(null);
  const [openTransitIdx, setOpenTransitIdx] = useState(null);
  const [pdfMsg, setPdfMsg] = useState('');

  const [natalData, setNatalData] = useState(null);
  const [natalGraph, setNatalGraph] = useState(null);
  const [matrixPkg, setMatrixPkg] = useState('base');
  const [matrixHtml, setMatrixHtml] = useState('');
  const [solarData, setSolarData] = useState(null);
  const [transitEvents, setTransitEvents] = useState([]);
  const todayIso = new Date().toISOString().split('T')[0];
  const [transitDate, setTransitDate] = useState(todayIso);
  const [transitGraph, setTransitGraph] = useState(null);
  const [baziPkg, setBaziPkg] = useState('base');
  const [baziHtml, setBaziHtml] = useState('');
  const [sacredData, setSacredData] = useState(null);
  useEffect(() => {
    localStorage.setItem('destinyForm', JSON.stringify(formData));
  }, [formData]);

  useEffect(() => {
    if (step !== 'result' || openChapter) return;
    if (activeTab === 'natal' && natalGraph && window.renderNatalChart) {
      window.renderNatalChart(natalGraph);
    }
    if (activeTab === 'transit' && transitGraph && window.renderTransitChart) {
      window.renderTransitChart(transitGraph, transitDate);
    }
  }, [step, activeTab, openChapter, natalGraph, transitGraph, transitDate]);

  const getUserId = () => window.Telegram?.WebApp?.initDataUnsafe?.user?.id || Number(localStorage.getItem('grimoire_guest_id') || 0);

  const openTool = (tabId) => {
    setActiveTab(tabId);
    setStep('form');
    setOpenChapter(null);
    setOpenTransitIdx(null);
    setPdfMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const unlockWithAd = async (key, afterFn) => {
    if (unlocked[key]) {
      if (afterFn) afterFn();
      return;
    }
    await showRewardedAd({
      userId: getUserId(),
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
    setOpenChapter(null);
    setOpenTransitIdx(null);
    setPdfMsg('');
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
      
      } else if (activeTab === 'transit') {
        const res = await fetch(`${API_BASE}/api/v1/transit`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ natal_date: formData.date, natal_time: formData.time, transit_date: transitDate, gender: formData.gender, lat, lon }),
        });
        const data = await res.json();
        setTransitEvents(data?.top_events || []);
        setTransitGraph(data?.graph_data || null);
      } else if (activeTab === 'bazi') {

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

  const downloadPdf = async (endpoint, payload, cost, title) => {
    setLoading(true);
    setPdfMsg('⏳ Сборка и переплёт PDF-манускрипта...');
    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, user_id: getUserId(), cost, title }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPdfMsg(`⚠️ ${data?.detail || 'Недостаточно кристаллов или ошибка сервера'}`);
        return;
      }
      if (data?.url) {
        setPdfMsg('✅ Манускрипт готов! Открываем файл...');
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
  const allTabs = isClassic
    ? [
        ...TABS,
        { id: 'synastry_go', icon: '💞', title: 'Синастрия', sub: 'Совместимость и сплав судеб' },
        { id: 'kids_go', icon: '🌟', title: 'Детский гороскоп', sub: 'Таланты и воспитание ребёнка' },
      ]
    : TABS;

  const currentMeta = allTabs.find((t) => t.id === activeTab);
  const needsCity = ['natal', 'solar', 'transit', 'finance', 'karma'].includes(activeTab);
  const needsTime = activeTab !== 'matrix';

  const chaptersMap = {
    ch1: { title: '🌞 Глава I. Ядро Личности и Знаки', html: natalData?.chapter1 },
    ch2: { title: '🏛️ Глава II. Космический Паспорт Домов', html: natalData?.chapter2 },
    ch3: { title: '🔮 Глава III. Астральное Противоядие', html: natalData?.chapter3 },
    s1: { title: '☀️ Часть I. Главный Вектор Года', html: solarData?.ch1 },
    s2: { title: '🏛️ Часть II. Дома и События Года', html: solarData?.ch2 },
    s3: { title: '🕯️ Часть III. 12 Сакральных Дней', html: solarData?.ch3 },
  };

  const renderChapterButton = (key, title, sub, isFree) => {
    const isUnlocked = isFree || unlocked[key];
    return (
      <section
        onClick={() => {
          const openIt = () => {
            setOpenChapter(key);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          };
          if (isUnlocked) openIt();
          else unlockWithAd(key, openIt);
        }}
        style={{
          ...glassCard,
          marginBottom: '10px',
          cursor: 'pointer',
          borderColor: isUnlocked ? 'rgba(52,211,153,0.4)' : 'rgba(167,139,250,0.35)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <section>
          <strong style={{ color: '#ffe066', fontSize: '14px', display: 'block' }}>{title}</strong>
          <span style={{ color: '#cbd5e1', fontSize: '11.5px' }}>{sub}</span>
        </section>
        <span style={{ padding: '5px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: 700, whiteSpace: 'nowrap', border: isUnlocked ? '1px solid #34d399' : '1px solid #a78bfa', color: isUnlocked ? '#34d399' : '#e9d5ff', background: 'rgba(0,0,0,0.35)' }}>
          {isUnlocked ? 'ОТКРЫТО' : '🎬 За рекламу'}
        </span>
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
            {!isClassic ? (
              <button onClick={() => navigate('/')} style={{ ...glassCard, padding: '8px 14px', borderRadius: '99px', color: '#ffe066', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}>← Назад</button>
            ) : <span style={{ width: '50px' }} />}
            <strong style={{ fontSize: '18px', color: '#ffe066' }}>🧭 Астропроцессор</strong>
            <span style={{ width: '50px' }} />
          </section>
          <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {allTabs.map((t, idx) => (
              <motion.section
                key={t.id}
                whileTap={{ scale: 0.96 }}
                onClick={() => (t.id === 'synastry_go' ? navigate('/relationships?tab=synastry') : t.id === 'kids_go' ? navigate('/relationships?tab=kids') : openTool(t.id))}

                style={{ ...glassCard, gridColumn: idx === 0 || (isClassic && idx === allTabs.length - 1) ? '1 / -1' : 'auto', cursor: 'pointer' }}
              >
                <strong style={{ fontSize: '14.5px', color: '#fff', display: 'block', marginBottom: '3px' }}>{t.icon} {t.title}</strong>
                <span style={{ fontSize: '11px', color: 'rgba(243, 232, 255, 0.72)' }}>{t.sub}</span>
              </motion.section>
            ))}
          </section>
        </section>
      ) : openChapter && chaptersMap[openChapter] ? (
        <section>
          <button onClick={() => { setOpenChapter(null); window.scrollTo({ top: 0, behavior: 'smooth' }); }} style={{ ...glassCard, width: '100%', padding: '11px', marginBottom: '12px', color: '#ffe066', fontWeight: 700, fontSize: '13.5px', cursor: 'pointer' }}>
            ← К натальной карте и главам
          </button>
          <section style={glassCard}>
            <strong style={{ fontSize: '16px', color: '#ffe066', display: 'block', marginBottom: '12px' }}>{chaptersMap[openChapter].title}</strong>
            <section style={{ fontSize: '14px', lineHeight: 1.6 }} dangerouslySetInnerHTML={{ __html: chaptersMap[openChapter].html || '' }} />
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
                onSelect={(p) => setFormData({ ...formData, date: p.date, time: p.time, gender: p.gender, city: p.city || '', lat: p.lat, lon: p.lon })}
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
                    <CityAutocompleteInput value={formData.city} onChange={(val) => setFormData({ ...formData, city: val })} onSelectCity={({ city, lat, lon }) => setFormData({ ...formData, city, lat, lon })} />
                  </section>
                  <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
                    <input type="number" step="0.0001" value={formData.lat} onChange={(e) => setFormData({ ...formData, lat: e.target.value })} placeholder="Широта" style={inputStyle} />
                    <input type="number" step="0.0001" value={formData.lon} onChange={(e) => setFormData({ ...formData, lon: e.target.value })} placeholder="Долгота" style={inputStyle} />
                  </section>
                </>
              )}
              {activeTab === 'transit' && (
                <section style={{ marginBottom: '10px' }}>
                  <span style={{ display: 'block', fontSize: '11.5px', color: '#cbd5e1', marginBottom: '4px' }}>Дата транзитного прогноза:</span>
                  <section style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '8px' }}>
                    <input type="date" value={transitDate} onChange={(e) => setTransitDate(e.target.value)} style={inputStyle} />
                    <button type="button" onClick={() => setTransitDate(todayIso)} style={{ ...inputStyle, width: 'auto', padding: '0 14px', borderColor: '#ffe066', color: '#ffe066', fontWeight: 600, cursor: 'pointer' }}>
                      На сегодня
                    </button>
                  </section>
                </section>
              )}

              <button onClick={() => runCalculation()} disabled={loading} style={goldBtn}>
                {loading ? '✨ Считываю сферы...' : '✧ Рассчитать Карту ✧'}
              </button>
            </section>
          ) : (
            <section>
              <section style={{ ...glassCard, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', padding: '10px 14px' }}>
                <span style={{ fontSize: '12.5px', color: '#fef08a' }}>
  {activeTab === 'transit' ? `⚡ Транзит на ${transitDate}` : formData.date} {formData.city ? `• ${formData.city}` : ''}
</span>

                <button onClick={() => setStep('form')} style={{ background: 'none', border: '1px solid #ffe066', borderRadius: '8px', color: '#ffe066', padding: '4px 10px', fontSize: '12px', cursor: 'pointer' }}>✎ Изменить</button>
              </section>

              {pdfMsg && <p style={{ textAlign: 'center', fontSize: '13px', color: '#6ee7b7', marginBottom: '10px' }}>{pdfMsg}</p>}

              {loading ? (
                <p style={{ textAlign: 'center', padding: '28px', color: '#ffe066' }}>✨ Астропроцессор вычисляет координаты...</p>
              ) : (
                <section>
                  {activeTab === 'natal' && natalData && (
                    <section>
                      <section id="natal-svg-container" style={{ width: '100%', maxWidth: '330px', margin: '0 auto 14px' }} />
                      {renderChapterButton('ch1', '🌞 Глава I. Ядро Личности и Знаки', 'Солнце, Луна, Асцендент и планеты', true)}
                      {renderChapterButton('ch2', '🏛️ Глава II. Космический Паспорт Домов', '12 сфер жизни, финансы и карьера', false)}
                      {renderChapterButton('ch3', '🔮 Глава III. Астральное Противоядие', 'Глубинный синтез стихий и ключи силы', false)}
                      <button onClick={() => downloadPdf('/api/v1/natal/download-pdf', { date: formData.date, time: formData.time, gender: formData.gender, lat: Number(formData.lat), lon: Number(formData.lon), tz_offset: 3 }, 60, 'Полный Натальный Манускрипт')} style={{ ...goldBtn, marginTop: '6px' }}>
                        📜 Скачать Полный Натальный Манускрипт (PDF) • 60 💎
                      </button>
                    </section>
                  )}

                  {activeTab === 'matrix' && (
                    <section>
                      <MatrixOctagramSvg dateStr={formData.date} />
                      <section style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
                        {[['base', 'Личность', true], ['material', '🎬 Деньги и Род', false], ['chronos', '🎬 Хронос', false]].map(([id, lbl, free]) => (
                          <button key={id} onClick={() => (free || unlocked[`m_${id}`] ? runCalculation(id) : unlockWithAd(`m_${id}`, () => runCalculation(id)))} style={{ flex: 1, padding: '8px', borderRadius: '10px', cursor: 'pointer', fontWeight: 700, fontSize: '11.5px', border: matrixPkg === id ? '1px solid #ffe066' : '1px solid rgba(255,255,255,0.15)', background: matrixPkg === id ? 'rgba(255,224,102,0.18)' : 'rgba(255,255,255,0.04)', color: matrixPkg === id ? '#ffe066' : '#cbd5e1' }}>
                            {lbl}
                          </button>
                        ))}
                      </section>
                      <section style={glassCard} dangerouslySetInnerHTML={{ __html: matrixHtml }} />
                      <button onClick={() => downloadPdf('/api/v1/matrix/download-pdf', { date: formData.date, gender: formData.gender, package_id: matrixPkg === 'base' ? 1 : matrixPkg === 'material' ? 2 : 3 }, 55, 'Матрица Судьбы (PDF)')} style={{ ...goldBtn, marginTop: '10px' }}>
                        📜 Скачать Манускрипт Матрицы (PDF) • 55 💎
                      </button>
                    </section>
                  )}

                  {activeTab === 'solar' && solarData && (
                    <section>
                      {renderChapterButton('s1', '☀️ Часть I. Главный Вектор Года', 'Солярный Асцендент и Солнце', true)}
                      {renderChapterButton('s2', '🏛️ Часть II. Дома и События Года', 'Карьера, отношения и финансы', false)}
                      {renderChapterButton('s3', '🕯️ Часть III. 12 Сакральных Дней', 'Ритуал закладки программы года', false)}
                      <button onClick={() => downloadPdf('/api/v1/solar/download-pdf', { date: formData.date, time: formData.time, gender: formData.gender, lat: Number(formData.lat), lon: Number(formData.lon), tz_offset: 3, year: new Date().getFullYear() }, 70, 'Персональный Соляр на год')} style={{ ...goldBtn, marginTop: '6px' }}>
                        ☀️ Скачать Солярный Манускрипт (PDF) • 70 💎
                      </button>
                    </section>
                  )}

                  {activeTab === 'transit' && (
                    <section>
                      <section id="transit-svg-container" style={{ width: '100%', maxWidth: '330px', margin: '0 auto 14px' }} />
                      {transitEvents.map((ev, i) => {
                        const isOpen = openTransitIdx === i;
                        return (
                          <section key={i} onClick={() => setOpenTransitIdx(isOpen ? null : i)} style={{ ...glassCard, marginBottom: '8px', cursor: 'pointer' }}>
                            <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: 0 }}>
                              <strong style={{ color: '#ffe066', fontSize: '13.5px' }}>⚡ {ev.planet} ➔ {ev.target || 'Небо'}</strong>
                              <span style={{ color: '#a78bfa', fontSize: '12px', fontWeight: 700 }}>{isOpen ? '▲' : '▼'}</span>
                            </p>
                            {isOpen && <p style={{ margin: '10px 0 0', paddingTop: '10px', borderTop: '1px dashed rgba(226,194,117,0.25)', fontSize: '13.5px', lineHeight: 1.55 }}>{ev.text}</p>}
                          </section>
                        );
                      })}
                      <button onClick={() => downloadPdf('/api/v1/transits/download-pdf', { natal_date: formData.date, natal_time: formData.time, target_year: new Date().getFullYear() + 1, gender: formData.gender, lat: Number(formData.lat), lon: Number(formData.lon), tz_offset: 3 }, 70, 'Годовой Астро-Планер (Транзиты)')} style={{ ...goldBtn, marginTop: '6px' }}>
                        📅 Скачать Годовой Астро-Планер (PDF) • 70 💎
                      </button>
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

                  {activeTab === 'finance' && sacredData && (
                    <section>
                      <section style={{ ...glassCard, marginBottom: '10px' }} dangerouslySetInnerHTML={{ __html: sacredData.teasers?.finance || '' }} />
                      <button onClick={() => downloadPdf('/api/v1/finance/download-pdf', { date: formData.date, time: formData.time, gender: formData.gender, lat: Number(formData.lat), lon: Number(formData.lon), tz_offset: 3 }, 85, 'Финансовый Код Капитала')} style={goldBtn}>
                        💼 Скачать Финансовый Код Капитала (PDF) • 85 💎
                      </button>
                    </section>
                  )}

                  {activeTab === 'karma' && sacredData && (
                    <section>
                      <section style={{ ...glassCard, marginBottom: '10px' }} dangerouslySetInnerHTML={{ __html: sacredData.teasers?.karma || '' }} />
                      <button onClick={() => downloadPdf('/api/v1/karma/download-pdf', { date: formData.date, time: formData.time, gender: formData.gender, lat: Number(formData.lat), lon: Number(formData.lon), tz_offset: 3 }, 70, 'Кармический Паспорт Души')} style={goldBtn}>
                        🌀 Скачать Кармический Паспорт Души (PDF) • 70 💎
                      </button>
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
