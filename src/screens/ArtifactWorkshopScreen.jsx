import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { API_BASE } from '../config/api';
import PersonPresetSelector from '../components/shared/PersonPresetSelector';
import { render3DTalismanCanvas, PLANETS_BY_DAY } from '../utils/sigilRenderer';
import { useNavigate, useSearchParams } from 'react-router-dom';


const METALS = [
  { id: 'gold', color: 'linear-gradient(135deg,#ffe066,#b45309)' },
  { id: 'silver', color: 'linear-gradient(135deg,#f8fafc,#64748b)' },
  { id: 'emerald', color: 'linear-gradient(135deg,#6ee7b7,#047857)' },
  { id: 'ruby', color: 'linear-gradient(135deg,#fda4af,#be123c)' },
  { id: 'amethyst', color: 'linear-gradient(135deg,#d8b4fe,#6b21a8)' },
];

const PRESET_BGS = [
  { id: 'cosmos', url: '', icon: '🌌' },
  { id: 'bg1', url: '/bg/bg1.jpg' },
  { id: 'bg2', url: '/bg/bg2.jpg' },
  { id: 'bg3', url: '/bg/bg3.jpg' },
  { id: 'bg4', url: '/bg/bg4.jpg' },
  { id: 'bg5', url: '/bg/bg5.jpg' },
  { id: 'bg6', url: '/bg/bg6.jpg' },
  { id: 'bg7', url: '/bg/bg7.jpg' },
];


const GOALS = [
  ['protect', '🛡️ Защита'], ['wealth', '💰 Достаток'], ['love', '💞 Любовь'],
  ['clarity', '🧠 Ясность'], ['luck', '🍀 Удача'], ['calm', '🧘 Спокойствие'],
  ['energy', '🔥 Энергия'], ['intuition', '🌙 Интуиция'],
];

const STYLES = [
  ['sigil', '🧿 Сигила'], ['runes', 'ᚠ Руны'], ['compass', '🧭 Вегвизир'],
  ['crystal', '💎 Кристалл'], ['mandala', '🌸 Мандала'], ['lunar', '🌙 Луна'],
  ['solar', '🌞 Соляр'], ['glyph', '🪐 Глиф'],
];

const METHODS = [
  ['rosecross', '🌹 Роза и Крест (22 лепестка)'],
  ['kamea', '🔢 Магический Квадрат Агриппы'],
  ['natalstar', '🌌 Натальная Звезда Аспектов (swisseph)'],
  ['arcana', '🃏 Октаграмма Арканов (Матрица Судьбы)'],
  ['sephirot', '🌳 Древо Сефирот (10 сфер и 22 пути)'],
];

const WORKSHOP_TILES = [
  { id: 'sigil', title: 'Мастерская Сигил', sub: 'Ювелирные обои 1080×1920 и Код Судьбы', icon: '🛡️' },
  { id: 'tea', title: 'Чайный алхимик', sub: 'Рецепт напитка и трав под стихию', icon: '🍵' },
  { id: 'stones', title: 'Камни-талисманы', sub: 'Подбор минералов по натальной карте', icon: '💎' },
  { id: 'candles', title: 'Магия свечей', sub: 'Огненный ритуал намерения', icon: '🕯️' },
  { id: 'money', title: 'Денежный код', sub: 'Нумерологический код богатства', icon: '💰' },
  { id: 'ward', title: 'Рунический оберег', sub: 'Скандинавская формула защиты', icon: 'ᚱ' },
];

export default function ArtifactWorkshopScreen({ onBack }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');

  const [activeTab, setActiveTab] = useState(initialTab || null);
  useEffect(() => {
    setActiveTab(searchParams.get('tab') || null);
    setResult(null);
    setSendStatus('');
  }, [searchParams]);

  const [loading, setLoading] = useState(false);
  const [sendStatus, setSendStatus] = useState('');
  const [result, setResult] = useState(null);

  const saved = JSON.parse(localStorage.getItem('user_birth_data') || '{}');
  const [sigilMode, setSigilMode] = useState('express');
  const [metal, setMetal] = useState('gold');
  const [finish, setFinish] = useState('neon');
  const [sigilName, setSigilName] = useState(saved.name || 'Хранитель');
  const [isPairMode, setIsPairMode] = useState(false);
  const [partnerName, setPartnerName] = useState('');

  const [sigilDate, setSigilDate] = useState(saved.date || '1993-04-23');
  const [goal, setGoal] = useState('protect');
  const [style, setStyle] = useState('sigil');
  const [method, setMethod] = useState('rosecross');
  const [destinyKey, setDestinyKey] = useState(null);
  const [bgImg, setBgImg] = useState(null);
  const [activeBgId, setActiveBgId] = useState('cosmos');
  const canvasRef = useRef(null);

  const [mood, setMood] = useState('Усталость');
  const [element, setElement] = useState('Огонь');
  const [stoneGoal, setStoneGoal] = useState('Защита и энергия');
  const [candleColor, setCandleColor] = useState('Золотая — успех и достаток');

  useEffect(() => {
    if (activeTab !== 'sigil' || !canvasRef.current) return;
    const combinedName = isPairMode && partnerName.trim()
      ? `${sigilName.replace(/\s*&.*$/, '').trim()} & ${partnerName.trim()}`
      : sigilName;
    render3DTalismanCanvas(canvasRef.current, {
      mode: sigilMode, metal, finish, name: combinedName, birthDate: sigilDate,
      goal, style, method, kameaSize: destinyKey?.kamea_size || 6,
      planetsLon: destinyKey?.planets_lon || null, bgImg,
      dayInfo: PLANETS_BY_DAY[new Date().getDay()],
    });
  }, [activeTab, sigilMode, metal, finish, sigilName, partnerName, isPairMode, sigilDate, goal, style, method, destinyKey, bgImg]);


  const fetchDestinyKey = async (dateOverride = null) => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/oracle/natal-sigil-key`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: dateOverride || sigilDate, time: saved.time || '12:00', lat: Number(saved.lat || 55.7558), lon: Number(saved.lon || 37.6173) }),
      });
      const ans = await res.json();
      if (ans?.status === 'ok') setDestinyKey(ans);
    } catch (e) {}
  };

  const sendToBotChat = async () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.92);
    const uid = window.Telegram?.WebApp?.initDataUnsafe?.user?.id || 0;
    if (uid > 0) {
      setSendStatus('⏳ Отправляем обои в чат бота...');
      try {
        const res = await fetch(`${API_BASE}/api/v1/oracle/send-sigil`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_id: uid, image_data: dataUrl }),
        });
        const ans = await res.json();
        if (ans?.status === 'ok') {
          setSendStatus('✅ Обои 1080×1920 отправлены в личный чат с ботом!');
          return;
        }
      } catch (e) {}
    }
    const link = document.createElement('a');
    link.download = `talisman_1080x1920_${Date.now()}.jpg`;
    link.href = dataUrl;
    link.click();
    setSendStatus('📲 Обои 1080×1920 сохранены на устройство!');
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
    border: '1px solid rgba(226, 194, 117, 0.35)',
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
    background: 'linear-gradient(135deg, rgba(255,224,102,0.24), rgba(168,85,247,0.3))',
    color: '#fef08a',
    fontWeight: 700,
    fontSize: '14px',
    cursor: 'pointer',
  };

  const callApi = async (endpoint, body) => {
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      });
      setResult(await res.json());
    } catch (e) {} finally {
      setLoading(false);
    }
  };

  const handleUploadBg = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => setBgImg(img);
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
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
            <strong style={{ fontSize: '18px', color: '#ffe066' }}>🛡️ Мастерская Талисманов</strong>
            <span style={{ width: '50px' }} />
          </section>

          <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {WORKSHOP_TILES.map((t, idx) => (
              <motion.button key={t.id} whileTap={{ scale: 0.96 }} onClick={() => { setActiveTab(t.id); setResult(null); setSendStatus(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }} style={{ ...crystalGlass, gridColumn: idx === 0 ? '1 / -1' : 'auto', textAlign: 'left', cursor: 'pointer' }}>
                <strong style={{ fontSize: '15px', color: '#fef08a', display: 'block' }}>{t.icon} {t.title}</strong>
                <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.72)', display: 'block', marginTop: '3px' }}>{t.sub}</span>
              </motion.button>
            ))}
          </section>
        </section>
      ) : (
        <section>
          <button 
            onClick={() => {
              if (initialTab) navigate('/sign');
              else { setActiveTab(null); setSearchParams({}); }
            }}
            style={{ ...crystalGlass, width: '100%', padding: '11px', marginBottom: '12px', color: '#ffe066', fontWeight: 700, fontSize: '13.5px', cursor: 'pointer' }}>
            ← Все инструменты раздела
          </button>

          <section style={crystalGlass}>
            {activeTab === 'sigil' && (
              <section>
                <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
                  <button onClick={() => setSigilMode('express')} style={{ ...field, background: sigilMode === 'express' ? 'rgba(255,224,102,0.22)' : 'rgba(255,255,255,0.06)', color: '#fef08a', fontWeight: 700, cursor: 'pointer' }}>⚡ Талисман Дня</button>
                  <button onClick={() => { setSigilMode('destiny'); fetchDestinyKey(); }} style={{ ...field, background: sigilMode === 'destiny' ? 'rgba(255,224,102,0.22)' : 'rgba(255,255,255,0.06)', color: '#fef08a', fontWeight: 700, cursor: 'pointer' }}>👑 Код Судьбы</button>
                </section>

                <section style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '12px' }}>
                  <section style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '7px' }}>
                    {METALS.map((m) => {
                      const active = metal === m.id;
                      return (
                        <button
                          key={m.id}
                          onClick={() => setMetal(m.id)}
                          style={{
                            width: '32px', height: '32px', borderRadius: '50%', background: m.color,
                            border: active ? '2px solid #fff' : '1px solid rgba(255,255,255,0.2)',
                            boxShadow: active ? '0 0 12px #ffe066' : 'none',
                            transform: active ? 'scale(1.12)' : 'scale(1)',
                            color: '#090710', fontWeight: 900, fontSize: '13px', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}
                        >
                          {active ? '✓' : ''}
                        </button>
                      );
                    })}

                    <span style={{ width: '22px', height: '1px', background: 'rgba(226,194,117,0.35)', margin: '2px 0' }} />

                    {[
                      ['neon', '✨', 'Неон'],
                      ['jewelry', '👑', 'Чеканка'],
                    ].map(([fid, icon, title]) => {
                      const active = finish === fid;
                      return (
                        <button
                          key={fid}
                          onClick={() => setFinish(fid)}
                          title={title}
                          style={{
                            width: '34px', height: '34px', borderRadius: '10px', padding: 0, cursor: 'pointer',
                            border: active ? '2px solid #ffe066' : '1px solid rgba(255,255,255,0.22)',
                            background: active ? 'rgba(255,224,102,0.25)' : '#0d0a14',
                            boxShadow: active ? '0 0 10px rgba(255,224,102,0.5)' : 'none',
                            transform: active ? 'scale(1.08)' : 'scale(1)',
                            color: '#ffe066', fontSize: '15px',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}
                        >
                          {icon}
                        </button>
                      );
                    })}
                  </section>

                  <canvas ref={canvasRef} style={{ width: '185px', height: '328px', borderRadius: '16px', border: '1.5px solid #ffe066', boxShadow: '0 12px 30px rgba(0,0,0,0.85)' }} />

                  <section style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    {PRESET_BGS.map((b) => {
                      const active = activeBgId === b.id;
                      return (
                        <button
                          key={b.id}
                          onClick={() => {
                            setActiveBgId(b.id);
                            if (!b.url) { setBgImg(null); return; }
                            const img = new Image();
                            img.onload = () => setBgImg(img);
                            img.src = b.url;
                          }}
                          style={{
                            position: 'relative', width: '34px', height: '34px', borderRadius: '9px', padding: 0, cursor: 'pointer',
                            border: active ? '2px solid #ffe066' : '1px solid rgba(255, 224, 102, 0.35)',
                            boxShadow: active ? '0 0 10px rgba(255,224,102,0.6)' : 'none',
                            transform: active ? 'scale(1.08)' : 'scale(1)',
                            background: b.url ? `url(${b.url}) center/cover` : 'radial-gradient(circle,#2e1065,#06050c)',
                            color: '#fff', fontSize: '15px',
                          }}
                        >
                          {b.icon || ''}
                          {active && (
                            <span style={{ position: 'absolute', top: '-4px', right: '-4px', width: '14px', height: '14px', borderRadius: '50%', background: '#ffe066', color: '#090710', fontSize: '9px', fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              ✓
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </section>
                </section>

                {sigilMode === 'destiny' && (
                  <PersonPresetSelector label="✨ Выбрать профиль для Кода Судьбы:" onSelect={(p) => { setSigilName(p.name || 'Хранитель'); setSigilDate(p.date || '1993-04-23'); fetchDestinyKey(p.date); }} />
                )}

                <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                  <input type="text" value={sigilName} onChange={(e) => setSigilName(e.target.value)} placeholder={isPairMode ? 'Ваше имя' : 'Имя или слово силы'} style={field} />
                  {isPairMode && sigilMode === 'express' ? (
                    <input type="text" value={partnerName} onChange={(e) => setPartnerName(e.target.value)} placeholder="💞 Имя партнёра" style={{ ...field, borderColor: '#f472b6' }} />
                  ) : sigilMode === 'express' ? (
                    <select value={goal} onChange={(e) => setGoal(e.target.value)} style={field}>
                      {GOALS.map(([v, l]) => <option key={v} value={v} style={{ color: '#000' }}>{l}</option>)}
                    </select>
                  ) : (
                    <input type="date" value={sigilDate} onChange={(e) => { setSigilDate(e.target.value); fetchDestinyKey(e.target.value); }} style={field} />
                  )}
                </section>

                {isPairMode && sigilMode === 'express' && (
                  <select value={goal} onChange={(e) => setGoal(e.target.value)} style={{ ...field, marginBottom: '8px' }}>
                    {GOALS.map(([v, l]) => <option key={v} value={v} style={{ color: '#000' }}>{l}</option>)}
                  </select>
                )}

                {sigilMode === 'express' ? (
                  <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
                    <select
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === '__PAIR__') {
                          setIsPairMode(true);
                          setSigilName(sigilName.replace(/\s*&.*$/, '').trim() || saved.name || 'Хранитель');
                          setGoal('love');
                        } else {
                          setIsPairMode(false);
                          setSigilName(val);
                        }
                      }}
                      style={field}
                    >
                      <option value={saved.name || 'Хранитель'} style={{ color: '#000' }}>👤 Моё имя</option>
                      <option value="__PAIR__" style={{ color: '#000' }}>💞 Для пары</option>
                      <option value="Мой дом" style={{ color: '#000' }}>🏠 Мой дом</option>
                      <option value="Авто и путь" style={{ color: '#000' }}>🚗 Авто / Путь</option>
                      <option value="Моё дело" style={{ color: '#000' }}>💼 Моё дело</option>
                      <option value="Цифровой щит" style={{ color: '#000' }}>📱 Цифровой щит</option>
                      <option value="Мой питомец" style={{ color: '#000' }}>🐾 Мой питомец</option>
                    </select>
                    <select value={style} onChange={(e) => setStyle(e.target.value)} style={field}>
                      {STYLES.map(([v, l]) => <option key={v} value={v} style={{ color: '#000' }}>{l}</option>)}
                    </select>
                  </section>
                ) : (
                  <select value={method} onChange={(e) => setMethod(e.target.value)} style={{ ...field, marginBottom: '10px' }}>
                    {METHODS.map(([v, l]) => <option key={v} value={v} style={{ color: '#000' }}>{l}</option>)}
                  </select>
                )}

                <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                  <button onClick={() => document.getElementById('sigil-bg-upload')?.click()} style={{ ...field, cursor: 'pointer', textAlign: 'center' }}>🖼️ Свой фон</button>
                  <input id="sigil-bg-upload" type="file" accept="image/*" onChange={handleUploadBg} style={{ display: 'none' }} />
                  <button onClick={sendToBotChat} style={goldBtn}>📲 Себе в чат (1080×1920)</button>
                </section>
                {sendStatus && <p style={{ textAlign: 'center', fontSize: '12.5px', color: '#6ee7b7', margin: 0 }}>{sendStatus}</p>}
              </section>
            )}

            {activeTab === 'tea' && (
              <section>
                <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
                  <input type="text" value={mood} onChange={(e) => setMood(e.target.value)} placeholder="Состояние" style={field} />
                  <input type="text" value={element} onChange={(e) => setElement(e.target.value)} placeholder="Стихия" style={field} />
                </section>
                <button onClick={() => callApi('/api/v1/oracle/tea', { mood, element })} disabled={loading} style={goldBtn}>
                  {loading ? '✨ Завариваю травы...' : '🍵 Получить рецепт'}
                </button>
              </section>
            )}

            {activeTab === 'stones' && (
              <section>
                <PersonPresetSelector label="✨ Подставить данные:" onSelect={(p) => setSigilDate(p.date || '1993-04-23')} />
                <input type="text" value={stoneGoal} onChange={(e) => setStoneGoal(e.target.value)} placeholder="Цель талисмана" style={{ ...field, marginBottom: '10px' }} />
                <button onClick={() => callApi('/api/v1/astrology/stones', { level: 1, sign: saved.sign || 'taurus', gender: saved.gender || 'woman', goal: stoneGoal, date: sigilDate, time: saved.time || '12:00' })} disabled={loading} style={goldBtn}>
                  {loading ? '✨ Ищу минерал...' : '💎 Подобрать камень'}
                </button>
              </section>
            )}

            {activeTab === 'candles' && (
              <section>
                <input type="text" value={candleColor} onChange={(e) => setCandleColor(e.target.value)} style={{ ...field, marginBottom: '10px' }} />
                <button onClick={() => setResult({ text: `Ритуал свечи (${candleColor}):\n\nЗажгите свечу на растущей Луне. Сформулируйте намерение в настоящем времени, глядя на пламя 3 минуты.` })} style={goldBtn}>
                  🕯️ Зажечь свечу
                </button>
              </section>
            )}

            {activeTab === 'money' && (
              <button onClick={() => {
                const d = sigilDate.replace(/\D/g, '').split('').map(Number);
                const s = (a) => { let r = a.reduce((x, y) => x + y, 0); while (r > 9) r = String(r).split('').map(Number).reduce((x, y) => x + y, 0); return r; };
                const c1 = s(d.slice(6, 8)), c2 = s(d.slice(4, 6)), c3 = s(d.slice(0, 4)), c4 = s([c1, c2, c3]);
                setResult({ text: `Ваш персональный Денежный Код: ${c1}${c2}${c3}${c4}` });
              }} style={goldBtn}>
                💰 Рассчитать Денежный код
              </button>
            )}

            {activeTab === 'ward' && (
              <button onClick={() => setResult({ text: 'Рунический став «Щит Хранителя»: АЛЬГИЗ (ᛉ) + ОТАЛА (ᛟ) + СОУЛУ (ᛊ)' })} style={goldBtn}>
                ᚱ Сплести рунический оберег
              </button>
            )}

            {result && (
              <p style={{ marginTop: '12px', fontSize: '14px', lineHeight: 1.55, whiteSpace: 'pre-wrap' }}>
                {result.recipe || result.data || result.text || JSON.stringify(result, null, 2)}
              </p>
            )}
          </section>
        </section>
      )}
    </section>
  );
}
