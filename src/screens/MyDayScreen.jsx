import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { API_BASE } from '../config/api';
import PersonPresetSelector from '../components/shared/PersonPresetSelector';
import CityAutocompleteInput from '../components/shared/CityAutocompleteInput';
import BeautyGuideSection from '../components/BeautyGuideSection';
import RetroTrafficSection from '../components/RetroTrafficSection';



const ZODIACS = [
  ['aries', '♈', 'Овен'], ['taurus', '♉', 'Телец'], ['gemini', '♊', 'Близнецы'],
  ['cancer', '♋', 'Рак'], ['leo', '♌', 'Лев'], ['virgo', '♍', 'Дева'],
  ['libra', '♎', 'Весы'], ['scorpio', '♏', 'Скорпион'], ['sagittarius', '♐', 'Стрелец'],
  ['capricorn', '♑', 'Козерог'], ['aquarius', '♒', 'Водолей'], ['pisces', '♓', 'Рыбы'],
];

const TOTEMS = [
  ['крыса', '🐀', 'Крыса'], ['бык', '🐂', 'Бык'], ['тигр', '🐅', 'Тигр'], ['кролик', '🐇', 'Кролик'],
  ['дракон', '🐉', 'Дракон'], ['змея', '🐍', 'Змея'], ['лошадь', '🐎', 'Лошадь'], ['коза', '🐐', 'Коза'],
  ['обезьяна', '🐒', 'Обезьяна'], ['петух', '🐓', 'Петух'], ['собака', '🐕', 'Собака'], ['свинья', '🐖', 'Свинья'],
];

const MANTRAS = [
  ['ОМ ГАМ ГАНАПАТАЙЕ НАМАХА', 'Снятие препятствий и ясность пути', 'Изумрудно-золотой • Авантюрин'],
  ['ОМ ШРИ МАХАЛАКШМИЕЙ НАМАХА', 'Притяжение изобилия и гармонии', 'Золотисто-янтарный • Цитрин'],
  ['ОМ НАМАХ ШИВАЯ', 'Внутренняя тишина, защита и трансформация', 'Индиго-фиолетовый • Аметист'],
  ['ОМ ТАРЕ ТУТТАРЕ ТУРЕ СВАХА', 'Интуиция, мягкая сила и поддержка Неба', 'Лунно-жемчужный • Лунный камень'],
  ['ОМ ХРИМ СУРЬЯЯ НАМАХА', 'Солнечная воля, лидерство и жизненная сила', 'Рубиново-огненный • Гранат'],
];

const TABS = [
  { id: 'horoscope', icon: '♈', title: 'Гороскоп на сегодня', sub: 'Западный и Восточный' },
  { id: 'lunar', icon: '🌙', title: 'Луна и Стрижки', sub: 'Лунный день и Бьюти-гид' },
  { id: 'bio', icon: '⚡', title: 'Биоритмы и Энергия', sub: 'Тонус тела и разума' },
  { id: 'hours', icon: '⏳', title: 'Астро-часы суток', sub: 'Планетарный управитель' },
  { id: 'advice', icon: '✨', title: 'Совет дня (3 ключа)', sub: 'Луна, Число и Солнце' },
  { id: 'retro', icon: '🪐', title: 'Ретро-светофор', sub: 'Петли планет и дела' },
  { id: 'mantra', icon: '🕉️', title: 'Мантра, Цвет и Камень', sub: 'Вибрация сегодняшних суток' },
];

function detectSign(dateStr) {
  const [, m, d] = (dateStr || '1993-04-23').split('-').map(Number);
  if ((m === 3 && d >= 21) || (m === 4 && d <= 19)) return 'aries';
  if ((m === 4 && d >= 20) || (m === 5 && d <= 20)) return 'taurus';
  if ((m === 5 && d >= 21) || (m === 6 && d <= 20)) return 'gemini';
  if ((m === 6 && d >= 21) || (m === 7 && d <= 22)) return 'cancer';
  if ((m === 7 && d >= 23) || (m === 8 && d <= 22)) return 'leo';
  if ((m === 8 && d >= 23) || (m === 9 && d <= 22)) return 'virgo';
  if ((m === 9 && d >= 23) || (m === 10 && d <= 22)) return 'libra';
  if ((m === 10 && d >= 23) || (m === 11 && d <= 21)) return 'scorpio';
  if ((m === 11 && d >= 22) || (m === 12 && d <= 21)) return 'sagittarius';
  if ((m === 12 && d >= 22) || (m === 1 && d <= 19)) return 'capricorn';
  if ((m === 1 && d >= 20) || (m === 2 && d <= 18)) return 'aquarius';
  return 'pisces';
}

function detectTotem(dateStr) {
  const y = Number((dateStr || '1993-04-23').split('-')[0]) || 1993;
  const order = ['обезьяна', 'петух', 'собака', 'свинья', 'крыса', 'бык', 'тигр', 'кролик', 'дракон', 'змея', 'лошадь', 'коза'];
  return order[y % 12];
}
export default function MyDayScreen({ isClassic = false }) {
  const navigate = useNavigate();
  const saved = JSON.parse(localStorage.getItem('user_birth_data') || '{}');
  const todayIso = new Date().toISOString().split('T')[0];

  const [activeTab, setActiveTab] = useState(null);
  const [step, setStep] = useState('form');
  const [horoscopeSub, setHoroscopeSub] = useState('west');
  const [adviceMode, setAdviceMode] = useState('luna');
  const [loading, setLoading] = useState(false);

  const [targetDate, setTargetDate] = useState(todayIso);
  const [targetTime, setTargetTime] = useState(() => new Date().toTimeString().slice(0, 5));
  const [person, setPerson] = useState({
    date: saved.date || '1993-04-23',
    time: saved.time || '12:00',
    gender: saved.gender || 'woman',
    city: saved.city || '',
    lat: saved.lat || 55.7558,
    lon: saved.lon || 37.6173,
  });

  const [sign, setSign] = useState(() => detectSign(saved.date));
  const [totem, setTotem] = useState(() => detectTotem(saved.date));
  const [birthYear, setBirthYear] = useState(() => Number((saved.date || '1993-04-23').split('-')[0]) || 1993);

  const [horoscopeHtml, setHoroscopeHtml] = useState('');
  const [easternHtml, setEasternHtml] = useState('');
  const [moonHtml, setMoonHtml] = useState('');
  const [beautyDays, setBeautyDays] = useState([]);
  const [bioData, setBioData] = useState(null);
  const [hoursData, setHoursData] = useState(null);
  const [adviceData, setAdviceData] = useState(null);
  const [retroList, setRetroList] = useState([]);

  const tzOffset = -new Date().getTimezoneOffset() / 60;

  const runToolCalculation = async (tabId) => {
    setLoading(true);
    setStep('result');
    const lat = Number(person.lat) || 55.7558;
    const lon = Number(person.lon) || 37.6173;

    try {
      if (tabId === 'horoscope') {
        const [west, east] = await Promise.all([
          fetch(`${API_BASE}/api/v1/horoscope`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sign, period: 'daily', gender: person.gender, date: targetDate, client_time: targetTime, tz_offset: tzOffset, lat, lon }),
          }).then((r) => r.json()),
          fetch(`${API_BASE}/api/v1/horoscope/eastern_daily`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_birth_year: Number(birthYear), gender: person.gender, target_date: targetDate }),
          }).then((r) => r.json()),
        ]);
        setHoroscopeHtml(west?.data?.forecast || 'Прогноз сонастраивается...');
        setEasternHtml(east?.html || '');
      } else if (tabId === 'lunar') {
        const [moon, beauty] = await Promise.all([
          fetch(`${API_BASE}/api/v1/moon-calendar`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ date: targetDate }),
          }).then((r) => r.json()),
          fetch(`${API_BASE}/api/v1/lunar/beauty-week`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ date: targetDate, client_time: targetTime }),
          }).then((r) => r.json()),
        ]);
        setMoonHtml(moon?.data || 'Лунный календарь недоступен.');
        setBeautyDays(beauty?.days || []);
      } else if (tabId === 'bio') {
        const res = await fetch(`${API_BASE}/api/v1/astrology/biorhythms`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ birthdate: person.date, gender: person.gender, target_date: targetDate, tz_offset: tzOffset }),
        }).then((r) => r.json());
        setBioData(res);
      } else if (tabId === 'hours') {
        const res = await fetch(`${API_BASE}/api/v1/astrology/hours`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ date: targetDate, time: targetTime, lat, lon }),
        }).then((r) => r.json());
        setHoursData(res);
      } else if (tabId === 'advice') {
        const res = await fetch(`${API_BASE}/api/v1/astrology/daily-advice`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: adviceMode, gender: person.gender, zodiac: sign, birthdate: person.date, birthtime: person.time, lat, lon }),
        }).then((r) => r.json());
        setAdviceData(res);
      } else if (tabId === 'retro') {
        const res = await fetch(`${API_BASE}/api/v1/astro/retro-status`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ date: targetDate }),
        }).then((r) => r.json());
        setRetroList(res?.planets || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const openTool = (id) => {
    setActiveTab(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (id === 'retro' || id === 'mantra') {
      runToolCalculation(id);
    } else {
      setStep('form');
    }
  };
  const crystalGlass = {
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

  const field = {
    background: 'rgba(13, 10, 22, 0.72)',
    border: '1px solid rgba(226, 194, 117, 0.35)',
    borderRadius: '10px',
    padding: '9px 10px',
    color: '#fff',
    fontSize: '13px',
    width: '100%',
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

  const applyPreset = (p) => {
    setPerson({ date: p.date, time: p.time, gender: p.gender, city: p.city || '', lat: p.lat, lon: p.lon });
    setSign(detectSign(p.date));
    setTotem(detectTotem(p.date));
    setBirthYear(Number((p.date || '1993-04-23').split('-')[0]) || 1993);
  };

  const currentMeta = TABS.find((t) => t.id === activeTab);
  const isMercRetro = retroList.find((x) => x.key === 'Mercury')?.retro;
  const isVenRetro = retroList.find((x) => x.key === 'Venus')?.retro;
  const isMarsRetro = retroList.find((x) => x.key === 'Mars')?.retro;
  const mantraPick = MANTRAS[new Date().getDate() % MANTRAS.length];

  return (
    <section style={{ minHeight: '100vh', padding: '14px 14px 96px', color: '#f3e8ff' }}>
      {!activeTab ? (
        <section>
          <section style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            {!isClassic ? (
              <button onClick={() => navigate('/')} style={{ ...crystalGlass, padding: '8px 14px', borderRadius: '99px', color: '#ffe066', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}>
                ← Назад
              </button>
            ) : (
              <span style={{ width: '50px' }} />
            )}
            <strong style={{ fontSize: '18px', color: '#ffe066' }}>☀️ На каждый день</strong>
            <span style={{ width: '50px' }} />
          </section>
          <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {TABS.map((t, idx) => (
              <motion.section key={t.id} whileTap={{ scale: 0.96 }} onClick={() => openTool(t.id)} style={{ ...crystalGlass, gridColumn: idx === 0 ? '1 / -1' : 'auto', cursor: 'pointer' }}>
                <strong style={{ fontSize: '14.5px', color: '#fff', display: 'block', marginBottom: '2px' }}>{t.icon} {t.title}</strong>
                <span style={{ fontSize: '11px', color: 'rgba(243, 232, 255, 0.72)' }}>{t.sub}</span>
              </motion.section>
            ))}
          </section>
        </section>
      ) : (
        <section>
          <button onClick={() => setActiveTab(null)} style={{ ...crystalGlass, width: '100%', padding: '11px', marginBottom: '12px', color: '#ffe066', fontWeight: 700, fontSize: '13.5px', cursor: 'pointer' }}>
            ← Все инструменты раздела
          </button>

          {step === 'form' ? (
            <section style={{ ...crystalGlass, position: 'relative', zIndex: 20 }}>
              <strong style={{ fontSize: '16px', color: '#ffe066', display: 'block', marginBottom: '10px' }}>{currentMeta?.icon} {currentMeta?.title}</strong>

              {['horoscope', 'bio', 'hours', 'advice'].includes(activeTab) && (
                <PersonPresetSelector label="✨ Выбрать из сохранённых профилей:" onSelect={applyPreset} />
              )}

              {activeTab === 'horoscope' && (
                <section style={{ marginBottom: '10px' }}>
                  <section style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                    {[['west', '♈ Западный'], ['east', '🐉 Восточный']].map(([id, lbl]) => (
                      <button key={id} onClick={() => setHoroscopeSub(id)} style={{ flex: 1, padding: '8px', borderRadius: '10px', cursor: 'pointer', fontWeight: 700, fontSize: '12.5px', border: horoscopeSub === id ? '1px solid #ffe066' : '1px solid rgba(255,255,255,0.15)', background: horoscopeSub === id ? 'rgba(255,224,102,0.18)' : 'rgba(255,255,255,0.04)', color: horoscopeSub === id ? '#ffe066' : '#cbd5e1' }}>
                        {lbl}
                      </button>
                    ))}
                  </section>
                  {horoscopeSub === 'west' ? (
                    <select value={sign} onChange={(e) => setSign(e.target.value)} style={field}>
                      {ZODIACS.map(([slug, ic, nm]) => <option key={slug} value={slug} style={{ background: '#120d1d' }}>{ic} {nm}</option>)}
                    </select>
                  ) : (
                    <select value={totem} onChange={(e) => { const t = e.target.value; setTotem(t); const idx = TOTEMS.findIndex((x) => x[0] === t); if (idx >= 0) setBirthYear(1984 + idx); }} style={field}>
                      {TOTEMS.map(([slug, ic, nm]) => <option key={slug} value={slug} style={{ background: '#120d1d' }}>{ic} {nm}</option>)}
                    </select>
                  )}
                </section>
              )}

              {activeTab === 'advice' && (
                <section style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
                  {[['luna', '🌙 Луна'], ['numeric', '🔢 Число'], ['sun', '🪐 Солнце']].map(([m, lbl]) => (
                    <button key={m} onClick={() => setAdviceMode(m)} style={{ flex: 1, padding: '8px', borderRadius: '10px', cursor: 'pointer', fontWeight: 700, fontSize: '12px', border: adviceMode === m ? '1px solid #ffe066' : '1px solid rgba(255,255,255,0.15)', background: adviceMode === m ? 'rgba(255,224,102,0.18)' : 'rgba(255,255,255,0.04)', color: adviceMode === m ? '#ffe066' : '#cbd5e1' }}>
                      {lbl}
                    </button>
                  ))}
                </section>
              )}

              {activeTab === 'bio' && (
                <section style={{ marginBottom: '8px' }}>
                  <span style={{ display: 'block', fontSize: '11.5px', color: '#cbd5e1', marginBottom: '4px' }}>Дата рождения:</span>
                  <input type="date" value={person.date} onChange={(e) => setPerson({ ...person, date: e.target.value })} style={field} />
                </section>
              )}

              <section style={{ marginBottom: '8px' }}>
                <span style={{ display: 'block', fontSize: '11.5px', color: '#cbd5e1', marginBottom: '4px' }}>Выберите целевую дату:</span>
                <section style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '8px' }}>
                  <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} style={field} />
                  <button type="button" onClick={() => setTargetDate(todayIso)} style={{ ...field, width: 'auto', padding: '0 14px', borderColor: '#ffe066', color: '#ffe066', fontWeight: 600, cursor: 'pointer' }}>
                    На сегодня
                  </button>
                </section>
              </section>

              {activeTab === 'hours' && (
                <section style={{ marginBottom: '8px' }}>
                  <span style={{ display: 'block', fontSize: '11.5px', color: '#cbd5e1', marginBottom: '4px' }}>Время расчёта:</span>
                  <input type="time" value={targetTime} onChange={(e) => setTargetTime(e.target.value)} style={field} />
                </section>
              )}

              {['horoscope', 'bio', 'advice'].includes(activeTab) && (
                <section style={{ marginBottom: '8px' }}>
                  <span style={{ display: 'block', fontSize: '11.5px', color: '#cbd5e1', marginBottom: '4px' }}>Укажите ваш пол:</span>
                  <select value={person.gender} onChange={(e) => setPerson({ ...person, gender: e.target.value })} style={field}>
                    <option value="woman" style={{ background: '#120d1d' }}>Женщина ♀️</option>
                    <option value="man" style={{ background: '#120d1d' }}>Мужчина ♂️</option>
                  </select>
                </section>
              )}

              {['horoscope', 'hours', 'advice'].includes(activeTab) && (
                <section style={{ marginBottom: '12px' }}>
                  <span style={{ display: 'block', fontSize: '11.5px', color: '#cbd5e1', marginBottom: '4px' }}>Город (необязательно):</span>
                  <CityAutocompleteInput value={person.city} placeholder="Начните вводить город..." onChange={(val) => setPerson({ ...person, city: val })} onSelectCity={({ city, lat, lon }) => setPerson({ ...person, city, lat, lon })} />
                </section>
              )}

              <button onClick={() => runToolCalculation(activeTab)} disabled={loading} style={goldBtn}>
                🔮 Активировать Расчет
              </button>
            </section>
          ) : (
            <section>
              {!['retro', 'mantra'].includes(activeTab) && (
                <section style={{ ...crystalGlass, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', padding: '10px 14px' }}>
                  <span style={{ fontSize: '12.5px', color: '#fef08a' }}>📅 {targetDate} {person.city ? `• ${person.city}` : ''}</span>
                  <button onClick={() => setStep('form')} style={{ background: 'none', border: '1px solid #ffe066', borderRadius: '8px', color: '#ffe066', padding: '4px 10px', fontSize: '12px', cursor: 'pointer' }}>
                    ✎ Изменить
                  </button>
                </section>
              )}

              <section style={crystalGlass}>
                {loading ? (
                  <p style={{ textAlign: 'center', padding: '24px', color: '#ffe066' }}>✨ Считываю звёздные потоки...</p>
                ) : (
                  <section>
                    {activeTab === 'horoscope' && (
                      <section dangerouslySetInnerHTML={{ __html: horoscopeSub === 'west' ? horoscopeHtml : easternHtml }} />
                    )}

                    {activeTab === 'lunar' && (
                      <section>
                        <section style={{ lineHeight: 1.6, fontSize: '14px' }} dangerouslySetInnerHTML={{ __html: moonHtml }} />
                        <BeautyGuideSection initialDate={targetDate} />
                      </section>
                    )}

                    {activeTab === 'bio' && bioData && (
                      <section>
                        {[['Физический тонус', bioData.physical, '#34d399'], ['Эмоциональный баланс', bioData.emotional, '#f472b6'], ['Интеллектуальный поток', bioData.intellectual, '#60a5fa']].map(([lbl, val, col]) => (
                          <section key={lbl} style={{ marginBottom: '12px' }}>
                            <p style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', margin: '0 0 4px' }}>
                              <span>{lbl}</span>
                              <strong style={{ color: col }}>{val}%</strong>
                            </p>
                            <section style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '99px', overflow: 'hidden' }}>
                              <section style={{ width: `${val}%`, height: '100%', background: col, borderRadius: '99px' }} />
                            </section>
                          </section>
                        ))}
                        {bioData.advice && <section style={{ marginTop: '12px', fontSize: '13.5px', lineHeight: 1.55 }} dangerouslySetInnerHTML={{ __html: bioData.advice }} />}
                      </section>
                    )}
                    {activeTab === 'hours' && hoursData && (
                      <section>
                        <strong style={{ fontSize: '16px', color: '#ffe066', display: 'block', marginBottom: '8px' }}>
                          {hoursData.planet_symbol} Планетарный час: {hoursData.current_hour_planet}
                        </strong>
                        <p style={{ fontSize: '14px', lineHeight: 1.6, margin: '0 0 10px' }}>{hoursData.influence}</p>
                        <p style={{ margin: 0, padding: '10px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', fontSize: '13px', color: '#a78bfa' }}>
                          Следующий час: {hoursData.next_planet_symbol} {hoursData.next_hour}
                        </p>
                      </section>
                    )}

                    {activeTab === 'advice' && adviceData && (
                      <section>
                        <strong style={{ fontSize: '15px', color: '#ffe066', display: 'block', marginBottom: '8px' }}>
                          ✨ {adviceData.title_addon || 'Совет Дня'}
                        </strong>
                        <section style={{ fontSize: '14px', lineHeight: 1.6 }} dangerouslySetInnerHTML={{ __html: adviceData.data }} />
                      </section>
                    )}

                    {activeTab === 'retro' && (
                      <RetroTrafficSection initialDate={targetDate} />
                    )}

                    {activeTab === 'mantra' && (
                      <section style={{ textAlign: 'center', padding: '8px 4px' }}>
                        <strong style={{ fontSize: '15px', color: '#ffe066', display: 'block', marginBottom: '8px' }}>🕉️ Мантра сегодняшних суток</strong>
                        <p style={{ fontSize: '16px', fontWeight: 700, color: '#fef08a', letterSpacing: '0.6px', margin: '0 0 6px' }}>{mantraPick[0]}</p>
                        <p style={{ fontSize: '13px', color: '#cbd5e1', margin: '0 0 12px' }}>{mantraPick[1]}</p>
                        <p style={{ margin: 0, padding: '10px', borderRadius: '12px', background: 'rgba(255,224,102,0.12)', border: '1px solid rgba(255,224,102,0.35)', fontSize: '13px', color: '#ffe066' }}>
                          💎 Цвет и камень дня: <strong>{mantraPick[2]}</strong>
                        </p>
                      </section>
                    )}
                  </section>
                )}
              </section>
            </section>
          )}
        </section>
      )}
    </section>
  );
}
