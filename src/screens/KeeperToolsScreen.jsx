import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { API_BASE } from '../config/api';
import { render3DTalismanCanvas, PLANETS_BY_DAY } from '../utils/sigilRenderer';

function detectSign(dateStr) {
  const [, m, d] = (dateStr || '1993-04-23').split('-').map(Number);
  if ((m === 3 && d >= 21) || (m === 4 && d <= 19)) return ['aries', '♈ Овен'];
  if ((m === 4 && d >= 20) || (m === 5 && d <= 20)) return ['taurus', '♉ Телец'];
  if ((m === 5 && d >= 21) || (m === 6 && d <= 20)) return ['gemini', '♊ Близнецы'];
  if ((m === 6 && d >= 21) || (m === 7 && d <= 22)) return ['cancer', '♋ Рак'];
  if ((m === 7 && d >= 23) || (m === 8 && d <= 22)) return ['leo', '♌ Лев'];
  if ((m === 8 && d >= 23) || (m === 9 && d <= 22)) return ['virgo', '♍ Дева'];
  if ((m === 9 && d >= 23) || (m === 10 && d <= 22)) return ['libra', '♎ Весы'];
  if ((m === 10 && d >= 23) || (m === 11 && d <= 21)) return ['scorpio', '♏ Скорпион'];
  if ((m === 11 && d >= 22) || (m === 12 && d <= 21)) return ['sagittarius', '♐ Стрелец'];
  if ((m === 12 && d >= 22) || (m === 1 && d <= 19)) return ['capricorn', '♑ Козерог'];
  if ((m === 1 && d >= 20) || (m === 2 && d <= 18)) return ['aquarius', '♒ Водолей'];
  return ['pisces', '♓ Рыбы'];
}

function reduceArcana(n) {
  let v = Math.abs(Math.round(Number(n) || 0));
  while (v > 22) v = String(v).split('').reduce((a, b) => a + Number(b), 0);
  return v === 0 ? 22 : v;
}

const ARCANA_SHORT = {
  1: 'Маг — сила слова, инициативы и создания новой реальности.',
  2: 'Жрица — глубокая интуиция, тайные знания и тихая мудрость.',
  3: 'Императрица — изобилие, красота, творчество и плодородие.',
  4: 'Император — порядок, структура, опора и лидерство.',
  5: 'Иерофант — наставничество, традиции и духовный авторитет.',
  6: 'Влюблённые — выбор сердцем, притяжение и гармония союза.',
  7: 'Колесница — стремительный прорыв, победа и движение вперёд.',
  8: 'Справедливость — баланс причин и следствий, честность.',
  9: 'Отшельник — глубина, самопознание и внутренний свет.',
  10: 'Колесо Фортуны — счастливый поворот судьбы и удача в потоке.',
  11: 'Сила — мягкое управление энергией, выдержка и харизма.',
  12: 'Повешенный — новый взгляд на привычное и мудрая пауза.',
  13: 'Трансформация — смелое обновление и выход на новый уровень.',
  14: 'Умеренность — алхимия спокойствия, исцеление и мера.',
  15: 'Искушение — магнетизм, страсть и испытание материей.',
  16: 'Башня — освобождение от старого ради настоящего фундамента.',
  17: 'Звезда — вдохновение, путеводный свет и исполнение мечты.',
  18: 'Луна — тонкая чувствительность, сны и сила подсознания.',
  19: 'Солнце — радость, успех, открытость и щедрость души.',
  20: 'Суд — пробуждение, зов рода и важные перемены.',
  21: 'Мир — масштаб, путешествия, гармония и целостность.',
  22: 'Шут — свобода, лёгкость шага и доверие Вселенной.',
};

const BALL_ANSWERS = [
  '✨ Бесспорно, звёзды на твоей стороне.',
  '🌙 Да, но действуй мягко и без суеты.',
  '🔥 Определённо да — время решительного шага.',
  '⏳ Сейчас туманно, спроси после заката.',
  '🛡️ Выжди 3 дня и прислушайся к интуиции.',
  '💎 Вселенная готовит для тебя лучший вариант.',
];

export default function KeeperToolsScreen({ tool, onOpenClassic }) {
  const navigate = useNavigate();
  const saved = JSON.parse(localStorage.getItem('user_birth_data') || 'null');
  const [hasProfile, setHasProfile] = useState(Boolean(saved?.date));
  const [quickDate, setQuickDate] = useState(saved?.date || '1993-04-23');
  const [loading, setLoading] = useState(false);

  const [dayInfo, setDayInfo] = useState(null);
  const [coreInfo, setCoreInfo] = useState(null);

  const [dateA, setDateA] = useState(saved?.date || '1993-04-23');
  const [dateB, setDateB] = useState('1995-08-20');
  const [unionResult, setUnionResult] = useState(null);

  const [taroResult, setTaroResult] = useState(null);
  const [ballAnswer, setBallAnswer] = useState('');
  const [ballShaking, setBallShaking] = useState(false);

  const [sigilName, setSigilName] = useState(saved?.name || 'Хранитель');
  const [sigilGoal, setSigilGoal] = useState('protect');
  const [sendMsg, setSendMsg] = useState('');
  const canvasRef = useRef(null);

  const getUserId = () => window.Telegram?.WebApp?.initDataUnsafe?.user?.id || Number(localStorage.getItem('grimoire_guest_id') || 0);
  const saveQuickDateToServer = async (dateVal) => {
    const updated = {
      name: saved?.name || window.Telegram?.WebApp?.initDataUnsafe?.user?.first_name || 'Путник',
      gender: saved?.gender || 'woman',
      date: dateVal,
      time: saved?.time || '12:00',
      city: saved?.city || 'Москва',
      notify_time: saved?.notify_time || '09:00',
    };
    localStorage.setItem('user_birth_data', JSON.stringify(updated));
    setHasProfile(true);
    try {
      await fetch(`${API_BASE}/api/v1/user/save-profile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: getUserId(),
          first_name: updated.name,
          gender: updated.gender,
          birth_date: updated.date,
          birth_time: updated.time,
          birth_city: updated.city,
          notify_time: updated.notify_time,
          tz_offset: -new Date().getTimezoneOffset() / 60,
        }),
      });
    } catch (e) {}
  };

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const nowTime = new Date().toTimeString().slice(0, 5);
    const tz = -new Date().getTimezoneOffset() / 60;

    if (tool === 'day') {
      setLoading(true);
      const [zSlug, zTitle] = detectSign(quickDate);
      Promise.all([
        fetch(`${API_BASE}/api/v1/astro/retro-status`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ date: today }),
        }).then((r) => r.json()).catch(() => null),
        hasProfile
          ? fetch(`${API_BASE}/api/v1/horoscope`, {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ sign: zSlug, period: 'daily', gender: saved?.gender || 'woman', date: today, client_time: nowTime, tz_offset: tz }),
            }).then((r) => r.json()).catch(() => null)
          : Promise.resolve(null),
      ]).then(([retro, horo]) => {
        const merc = (retro?.planets || []).find((p) => p.key === 'Mercury');
        let adviceHtml = '';
        if (horo?.data?.forecast) {
          const tmp = document.createElement('div');
          tmp.innerHTML = horo.data.forecast;
          adviceHtml = Array.from(tmp.children)
            .filter((el) => (el.textContent || '').includes('БЛАГОПРИЯТЕН') || (el.textContent || '').includes('НЕ СТОИТ'))
            .map((el) => el.outerHTML)
            .join('');
        }
        setDayInfo({ zTitle, mercRetro: Boolean(merc?.retro), adviceHtml });
        setLoading(false);
      });
    }

    if (tool === 'destiny' && hasProfile) {
      setLoading(true);
      const [y = 1993, m = 4, d = 23] = quickDate.split('-').map(Number);
      const a = reduceArcana(d), b = reduceArcana(m);
      const c = reduceArcana(String(y).split('').reduce((s, ch) => s + Number(ch), 0));
      const mainArc = reduceArcana(a + b + c + reduceArcana(a + b + c));
      fetch(`${API_BASE}/api/v1/natal`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: quickDate, time: saved?.time || '12:00', gender: saved?.gender || 'woman', lat: Number(saved?.lat || 55.7558), lon: Number(saved?.lon || 37.6173) }),
      })
        .then((r) => r.json())
        .then((res) => setCoreInfo({ mainArc, ch1: res?.manuscript?.chapter1 || '' }))
        .finally(() => setLoading(false));
    }
  }, [tool, hasProfile, quickDate]);

  useEffect(() => {
    if (tool !== 'talisman' || !canvasRef.current) return;
    render3DTalismanCanvas(canvasRef.current, {
      mode: 'express', metal: 'gold', finish: 'neon', name: sigilName,
      goal: sigilGoal, style: 'sigil', dayInfo: PLANETS_BY_DAY[new Date().getDay()],
    });
  }, [tool, sigilName, sigilGoal]);

  const calcUnionCode = () => {
    const sumDate = (ds) => {
      const [y = 1993, m = 4, d = 23] = ds.split('-').map(Number);
      const a = reduceArcana(d), b = reduceArcana(m);
      const c = reduceArcana(String(y).split('').reduce((s, ch) => s + Number(ch), 0));
      return reduceArcana(a + b + c + reduceArcana(a + b + c));
    };
    const arcA = sumDate(dateA);
    const arcB = sumDate(dateB);
    const pairArc = reduceArcana(arcA + arcB);
    setUnionResult({ arcA, arcB, pairArc, desc: ARCANA_SHORT[pairArc] });
  };

  const drawSingleTaro = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/taro/draw`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'single', gender: saved?.gender || 'woman' }),
      });
      setTaroResult(await res.json());
    } catch (e) {} finally {
      setLoading(false);
    }
  };

  const sendTalismanToChat = async () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.92);
    const uid = getUserId();
    if (uid > 0) {
      setSendMsg('⏳ Отправляю обои в чат...');
      try {
        const res = await fetch(`${API_BASE}/api/v1/oracle/send-sigil`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_id: uid, image_data: dataUrl }),
        });
        const ans = await res.json();
        if (ans?.status === 'ok') { setSendMsg('✅ Обои 1080×1920 отправлены в чат с ботом!'); return; }
      } catch (e) {}
    }
    const a = document.createElement('a');
    a.download = `talisman_${Date.now()}.jpg`;
    a.href = dataUrl;
    a.click();
    setSendMsg('📲 Обои сохранены на устройство!');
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
    width: '100%', background: 'rgba(13, 10, 22, 0.72)', border: '1px solid rgba(226, 194, 117, 0.35)',
    borderRadius: '10px', padding: '10px', color: '#fff', fontSize: '13.5px', boxSizing: 'border-box',
  };

  const goldBtn = {
    width: '100%', padding: '12px', borderRadius: '12px',
    borderTop: '1px solid rgba(255, 235, 150, 0.75)', borderLeft: '1px solid rgba(255, 235, 150, 0.5)',
    borderRight: '1px solid rgba(255, 255, 255, 0.1)', borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    background: 'linear-gradient(135deg, rgba(255,224,102,0.24), rgba(168,85,247,0.3))',
    color: '#fef08a', fontWeight: 700, fontSize: '14px', cursor: 'pointer',
  };

  const renderBookBridge = (text) => (
    <button
      onClick={onOpenClassic}
      style={{ ...crystalGlass, width: '100%', marginTop: '14px', textAlign: 'center', borderColor: 'rgba(167,139,250,0.45)', color: '#e9d5ff', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
    >
      📖 {text} →
    </button>
  );

  return (
    <section style={{ padding: '14px 14px 40px', color: '#fff' }}>
      <button onClick={() => navigate('/')} style={{ ...crystalGlass, width: '100%', padding: '11px', marginBottom: '14px', color: '#ffe066', fontWeight: 700, fontSize: '13.5px', cursor: 'pointer' }}>
        ← Вернуться к Хранителю
      </button>

      {tool === 'day' && (
        <section>
          <section style={{ ...crystalGlass, marginBottom: '12px' }}>
            <strong style={{ fontSize: '16px', color: '#ffe066', display: 'block', marginBottom: '8px' }}>🌅 Космический Компас Дня</strong>
            {dayInfo && (
              <p style={{ margin: 0, fontSize: '13px', color: '#e2e8f0' }}>
                ☿ Меркурий сегодня: <strong style={{ color: dayInfo.mercRetro ? '#f87171' : '#34d399' }}>{dayInfo.mercRetro ? 'Ретроградный (будьте внимательны)' : 'Директный (путь открыт)'}</strong>
              </p>
            )}
          </section>

          {!hasProfile ? (
            <section style={{ ...crystalGlass, borderColor: 'rgba(255,224,102,0.5)' }}>
              <strong style={{ fontSize: '14.5px', color: '#fef08a', display: 'block', marginBottom: '6px' }}>✨ Настроить личный прогноз</strong>
              <p style={{ fontSize: '12.5px', color: '#cbd5e1', margin: '0 0 10px' }}>Укажи только дату рождения — Хранитель сохранит её в Профиль и раскроет твой вектор дня:</p>
              <input type="date" value={quickDate} onChange={(e) => setQuickDate(e.target.value)} style={{ ...field, marginBottom: '10px' }} />
              <button onClick={() => saveQuickDateToServer(quickDate)} style={goldBtn}>🔮 Открыть мой прогноз</button>
            </section>
          ) : loading ? (
            <p style={{ textAlign: 'center', color: '#ffe066', padding: '20px' }}>✨ Считываю ритмы дня...</p>
          ) : dayInfo && (
            <section>
              <strong style={{ fontSize: '14px', color: '#ffe066', display: 'block', marginBottom: '8px' }}>{dayInfo.zTitle} — фокус суток:</strong>
              <section style={{ fontSize: '13.5px', lineHeight: 1.55 }} dangerouslySetInnerHTML={{ __html: dayInfo.adviceHtml }} />
            </section>
          )}
          {renderBookBridge('Хочешь полный гороскоп, биоритмы и календарь стрижек? Открыть Книгу')}
        </section>
      )}

      {tool === 'destiny' && (
        <section>
          {!hasProfile ? (
            <section style={crystalGlass}>
              <strong style={{ fontSize: '15px', color: '#ffe066', display: 'block', marginBottom: '6px' }}>🧭 Ядро твоей Судьбы</strong>
              <p style={{ fontSize: '12.5px', color: '#cbd5e1', margin: '0 0 10px' }}>Введи дату рождения, чтобы узнать главный Аркан и положение светил:</p>
              <input type="date" value={quickDate} onChange={(e) => setQuickDate(e.target.value)} style={{ ...field, marginBottom: '10px' }} />
              <button onClick={() => saveQuickDateToServer(quickDate)} style={goldBtn}>✨ Раскрыть Ядро Личности</button>
            </section>
          ) : loading ? (
            <p style={{ textAlign: 'center', color: '#ffe066', padding: '20px' }}>✨ Вычисляю координаты...</p>
          ) : coreInfo && (
            <section style={crystalGlass}>
              <strong style={{ fontSize: '15px', color: '#ffe066', display: 'block', marginBottom: '6px' }}>⚜️ Главный Аркан Судьбы: {coreInfo.mainArc}</strong>
              <p style={{ fontSize: '13px', color: '#e9d5ff', margin: '0 0 12px' }}>{ARCANA_SHORT[coreInfo.mainArc]}</p>
              <section style={{ fontSize: '13.5px', lineHeight: 1.55 }} dangerouslySetInnerHTML={{ __html: coreInfo.ch1 }} />
            </section>
          )}
          {renderBookBridge('Хочешь полную Натальную карту, Соляр и PDF? Открыть Книгу')}
        </section>
      )}

      {tool === 'love' && (
        <section style={crystalGlass}>
          <strong style={{ fontSize: '16px', color: '#ffe066', display: 'block', marginBottom: '6px' }}>💞 Экспресс-Код Союза</strong>
          <p style={{ fontSize: '12.5px', color: '#cbd5e1', margin: '0 0 10px' }}>Укажи две даты рождения, чтобы мгновенно увидеть главный Аркан вашей пары:</p>
          <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
            <input type="date" value={dateA} onChange={(e) => setDateA(e.target.value)} style={field} />
            <input type="date" value={dateB} onChange={(e) => setDateB(e.target.value)} style={field} />
          </section>
          <button onClick={calcUnionCode} style={goldBtn}>✨ Узнать Аркан Союза</button>
          {unionResult && (
            <section style={{ marginTop: '12px', padding: '12px', borderRadius: '12px', background: 'rgba(255,224,102,0.1)', border: '1px solid rgba(255,224,102,0.4)' }}>
              <strong style={{ color: '#ffe066', fontSize: '14.5px', display: 'block', marginBottom: '4px' }}>
                ⚜️ Аркан пары: {unionResult.pairArc} (ваш {unionResult.arcA} + партнёр {unionResult.arcB})
              </strong>
              <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.5 }}>{unionResult.desc}</p>
            </section>
          )}
          {renderBookBridge('Нужна астрологическая Синастрия и Книга Совместимости? Открыть Книгу')}
        </section>
      )}

      {tool === 'sign' && (
        <section style={crystalGlass}>
          <strong style={{ fontSize: '16px', color: '#ffe066', display: 'block', marginBottom: '10px' }}>🔮 Мгновенный Знак Вселенной</strong>
          <button onClick={drawSingleTaro} disabled={loading} style={{ ...goldBtn, marginBottom: '12px' }}>
            {loading ? '✨ Тасую колоду...' : '🃏 Вытянуть Карту Дня Таро'}
          </button>
          {taroResult && (
            <section style={{ marginBottom: '14px', padding: '10px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', fontSize: '13.5px', lineHeight: 1.55 }}>
              {taroResult.html ? <section dangerouslySetInnerHTML={{ __html: taroResult.html }} /> : <p style={{ margin: 0 }}>{taroResult.interpretation || taroResult.text}</p>}
            </section>
          )}
          <section style={{ textAlign: 'center', paddingTop: '10px', borderTop: '1px dashed rgba(255,255,255,0.15)' }}>
            <span style={{ fontSize: '12px', color: '#cbd5e1', display: 'block', marginBottom: '8px' }}>Задай вопрос про себя и коснись сферы:</span>
            <motion.section
              animate={ballShaking ? { rotate: [-6, 6, -6, 6, 0] } : {}}
              onClick={() => { setBallShaking(true); setTimeout(() => { setBallAnswer(BALL_ANSWERS[Math.floor(Math.random() * BALL_ANSWERS.length)]); setBallShaking(false); }, 550); }}
              style={{ width: '120px', height: '120px', margin: '0 auto', borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #7c3aed, #1e1b4b 65%, #090710)', border: '2px solid #ffe066', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: '10px' }}
            >
              <strong style={{ fontSize: '12px', color: '#fef08a' }}>{ballShaking ? '✨...' : ballAnswer || 'Коснись сферы'}</strong>
            </motion.section>
          </section>
          {renderBookBridge('Хочешь расклады на 3 карты, Руны, Ицзин и Сонник? Открыть Книгу')}
        </section>
      )}

      {tool === 'talisman' && (
        <section style={crystalGlass}>
          <strong style={{ fontSize: '16px', color: '#ffe066', display: 'block', marginBottom: '10px' }}>🛡️ Экспресс-Талисман Дня</strong>
          <canvas ref={canvasRef} style={{ width: '175px', height: '310px', display: 'block', margin: '0 auto 12px', borderRadius: '14px', border: '1.5px solid #ffe066' }} />
          <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
            <input type="text" value={sigilName} onChange={(e) => setSigilName(e.target.value)} placeholder="Ваше имя" style={field} />
            <select value={sigilGoal} onChange={(e) => setSigilGoal(e.target.value)} style={field}>
              <option value="protect" style={{ color: '#000' }}>🛡️ Защита</option>
              <option value="wealth" style={{ color: '#000' }}>💰 Достаток</option>
              <option value="love" style={{ color: '#000' }}>💞 Любовь</option>
              <option value="luck" style={{ color: '#000' }}>🍀 Удача</option>
            </select>
          </section>
          <button onClick={sendTalismanToChat} style={goldBtn}>📲 Отправить обои себе в чат (1080×1920)</button>
          {sendMsg && <p style={{ textAlign: 'center', fontSize: '12.5px', color: '#6ee7b7', margin: '8px 0 0' }}>{sendMsg}</p>}
          {renderBookBridge('Нужна чеканка, Код Судьбы, фоны и камни? Открыть полную Мастерскую')}
        </section>
      )}
    </section>
  );
}
