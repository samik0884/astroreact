import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { API_BASE } from '../config/api';

const KEEPER_TILES = [
  { id: 'taro', title: 'Таро', sub: 'Расклады Старших и Младших Арканов', icon: '🃏' },
  { id: 'runes', title: 'Руны', sub: 'Скандинавский Старший Футарк', icon: 'ᚱ' },
  { id: 'iching', title: 'Ицзин', sub: '6 бросков монет Книги Перемен', icon: '☯️' },
  { id: 'ramli', title: 'Рамли', sub: 'Арабская геомантия песка', icon: '⏳' },
  { id: 'dream', title: 'Сонник', sub: 'Юнгианский толкователь снов', icon: '🌙' },
];

const CLASSIC_TILES = [
  { id: 'taro', title: 'Таро', sub: 'Расклады Старших Арканов', icon: '🃏' },
  { id: 'dream', title: 'Сонник', sub: 'Юнгианский толкователь снов', icon: '🌙' },
  { id: 'iching', title: 'Ицзин', sub: '6 бросков монет Книги Перемен', icon: '☯️' },
  { id: 'runes', title: 'Руны', sub: 'Скандинавский Старший Футарк', icon: 'ᚱ' },
  { id: 'ramli', title: 'Рамли', sub: 'Арабская геомантия песка', icon: '⏳' },
  { id: 'go_stones', title: 'Камни', sub: 'Подбор минералов-талисманов', icon: '💎' },
  { id: 'go_candles', title: 'Магия свечей', sub: 'Огненный ритуал намерения', icon: '🕯️' },
  { id: 'go_money', title: 'Нумерология', sub: 'Тайный код вибрации имени', icon: '🔢' },
  { id: 'ball', title: 'Магический шар', sub: 'Мгновенный ответ на вопрос', icon: '🔮' },
  { id: 'go_tea', title: 'Чайный алхимик', sub: 'Рецепт напитка, трав и специй', icon: '🍵' },
];

const BALL_ANSWERS = [
  '✨ Бесспорно, звёзды на твоей стороне.',
  '🌙 Да, но действуй мягко и без суеты.',
  '🔥 Определённо да — время решительного шага.',
  '⏳ Сейчас туманно, спроси после заката.',
  '🛡️ Лучше выждать 3 дня и перепроверить знаки.',
  '💎 Вселенная готовит для тебя лучший вариант.',
  '🌑 Не торопи события — ответ придет во сне.',
];

export default function SignScreen({ onBack, isClassic = false }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const saved = JSON.parse(localStorage.getItem('user_birth_data') || '{}');
  const gender = saved.gender || 'woman';

  const [taroMode, setTaroMode] = useState('single');
  const [runeMode, setRuneMode] = useState('single');
  const [spreadType, setSpreadType] = useState('daily');
  const [dreamText, setDreamText] = useState('');

  const [ichingCasts, setIchingCasts] = useState([]);
  const [coinSpin, setCoinSpin] = useState(false);

  const [ramliClicks, setRamliClicks] = useState([]);
  const [sandPulse, setSandPulse] = useState(false);

  const [ballQuestion, setBallQuestion] = useState('');
  const [ballAnswer, setBallAnswer] = useState('');
  const [ballShaking, setBallShaking] = useState(false);
  const openTool = (id) => {
    if (id.startsWith('go_')) {
      navigate(`/artifact-workshop?tab=${id.replace('go_', '')}`);
      return;
    }
    setActiveTab(id);
    setResult(null);
    setError('');
    setIchingCasts([]);
    setRamliClicks([]);
    setBallAnswer('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const postOracle = async (endpoint, payload) => {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Ошибка сервера: ${res.status}`);
      setResult(await res.json());
    } catch (e) {
      setError(e.message || 'Оракул временно недоступен');
    } finally {
      setLoading(false);
    }
  };

  const handleCastIchingCoin = () => {
    if (coinSpin || ichingCasts.length >= 6) return;
    setCoinSpin(true);
    let score = 0;
    for (let i = 0; i < 3; i++) score += Math.random() > 0.5 ? 3 : 2;
    setTimeout(() => {
      const next = [...ichingCasts, score];
      setIchingCasts(next);
      setCoinSpin(false);
      if (next.length === 6) {
        postOracle('/api/v1/iching/draw', { casts: next, spread_type: spreadType, gender });
      }
    }, 550);
  };

  const handleTouchRamliSand = () => {
    if (sandPulse || ramliClicks.length >= 16) return;
    setSandPulse(true);
    const grains = Math.floor(Math.random() * 25) + 11;
    setTimeout(() => {
      const next = [...ramliClicks, grains];
      setRamliClicks(next);
      setSandPulse(false);
      if (next.length === 16) {
        postOracle('/api/v1/ramli/draw', { clicks: next, spread_type: spreadType, gender });
      }
    }, 280);
  };

  const handleAskMagicBall = () => {
    if (ballShaking) return;
    setBallShaking(true);
    setBallAnswer('');
    setTimeout(() => {
      const pick = BALL_ANSWERS[Math.floor(Math.random() * BALL_ANSWERS.length)];
      setBallAnswer(pick);
      setBallShaking(false);
    }, 650);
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

  const chip = (active) => ({
    padding: '8px 10px',
    borderRadius: '10px',
    border: active ? '1px solid #ffe066' : '1px solid rgba(255,255,255,0.16)',
    background: active ? 'rgba(255,224,102,0.18)' : 'rgba(255,255,255,0.05)',
    color: active ? '#fef08a' : '#e2e8f0',
    fontSize: '12px',
    fontWeight: active ? 700 : 400,
    cursor: 'pointer',
  });

  const tiles = isClassic ? CLASSIC_TILES : KEEPER_TILES;
  const currentMeta = tiles.find((t) => t.id === activeTab);

  return (
    <section style={{ padding: '14px 14px 96px', color: '#fff' }}>
      {!activeTab ? (
        <section>
          <section style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            {!isClassic && onBack ? (
              <button onClick={onBack} style={{ ...crystalGlass, padding: '8px 14px', borderRadius: '99px', color: '#ffe066', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                ← Назад
              </button>
            ) : <span style={{ width: '50px' }} />}
            <strong style={{ fontSize: '19px', color: '#ffe066' }}>🔮 {isClassic ? 'Оракул' : 'Получить знак'}</strong>
            <span style={{ width: '50px' }} />
          </section>

          <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {tiles.map((t, idx) => (
              <motion.button
                key={t.id}
                whileTap={{ scale: 0.96 }}
                onClick={() => openTool(t.id)}
                style={{ ...crystalGlass, gridColumn: !isClassic && idx === 0 ? '1 / -1' : 'auto', textAlign: 'left', cursor: 'pointer' }}
              >
                <strong style={{ fontSize: '15px', color: '#fef08a', display: 'block' }}>{t.icon} {t.title}</strong>
                <span style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.72)', display: 'block', marginTop: '3px' }}>{t.sub}</span>
              </motion.button>
            ))}
          </section>
        </section>
      ) : (
        <section>
          <button onClick={() => { setActiveTab(null); setResult(null); setError(''); }} style={{ ...crystalGlass, width: '100%', padding: '11px', marginBottom: '12px', color: '#ffe066', fontWeight: 700, fontSize: '13.5px', cursor: 'pointer' }}>
            ← Все инструменты раздела
          </button>

          <section style={crystalGlass}>
            <strong style={{ fontSize: '16px', color: '#ffe066', display: 'block', marginBottom: '12px' }}>{currentMeta?.icon} {currentMeta?.title}</strong>

            {activeTab === 'taro' && (
              <section>
                <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginBottom: '12px' }}>
                  {[['single', '1 карта'], ['pair', '2 карты'], ['triplet', '3 карты']].map(([val, lbl]) => (
                    <button key={val} onClick={() => setTaroMode(val)} style={chip(taroMode === val)}>{lbl}</button>
                  ))}
                </section>
                <button onClick={() => postOracle('/api/v1/taro/draw', { mode: taroMode, gender })} disabled={loading} style={goldBtn}>
                  {loading ? '✨ Тасую колоду...' : '🃏 Вытянуть Арканы'}
                </button>
              </section>
            )}

            {activeTab === 'runes' && (
              <section>
                <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginBottom: '12px' }}>
                  {[['single', '1 руна'], ['triplet', '3 руны'], ['love', 'Любовь']].map(([val, lbl]) => (
                    <button key={val} onClick={() => setRuneMode(val)} style={chip(runeMode === val)}>{lbl}</button>
                  ))}
                </section>
                <button onClick={() => postOracle('/api/v1/runes/draw', { mode: runeMode, gender })} disabled={loading} style={goldBtn}>
                  {loading ? '✨ Бросаю руны...' : 'ᚱ Открыть рунический знак'}
                </button>
              </section>
            )}

            {activeTab === 'iching' && (
              <section>
                <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginBottom: '12px' }}>
                  {[['daily', 'На день'], ['business', 'Дела'], ['love', 'Чувства']].map(([val, lbl]) => (
                    <button key={val} onClick={() => { setSpreadType(val); setIchingCasts([]); setResult(null); }} style={chip(spreadType === val)}>{lbl}</button>
                  ))}
                </section>

                <section style={{ display: 'flex', flexDirection: 'column-reverse', gap: '6px', padding: '12px', borderRadius: '12px', background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(226,194,117,0.25)', marginBottom: '12px' }}>
                  {[0, 1, 2, 3, 4, 5].map((lineIdx) => {
                    const val = ichingCasts[lineIdx];
                    const isYang = val === 7 || val === 9;
                    return (
                      <section key={lineIdx} style={{ height: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
                        {!val ? (
                          <span style={{ width: '100%', height: '2px', background: 'rgba(255,255,255,0.1)' }} />
                        ) : isYang ? (
                          <span style={{ width: '100%', height: '6px', borderRadius: '4px', background: '#ffe066', boxShadow: val === 9 ? '0 0 8px #a78bfa' : 'none' }} />
                        ) : (
                          <>
                            <span style={{ width: '44%', height: '6px', borderRadius: '4px', background: '#ffe066', boxShadow: val === 6 ? '0 0 8px #a78bfa' : 'none' }} />
                            <span style={{ width: '44%', height: '6px', borderRadius: '4px', background: '#ffe066', boxShadow: val === 6 ? '0 0 8px #a78bfa' : 'none' }} />
                          </>
                        )}
                      </section>
                    );
                  })}
                </section>

                <section style={{ display: 'flex', justifyContent: 'center', gap: '14px', marginBottom: '12px' }}>
                  {[0, 1, 2].map((c) => (
                    <motion.span
                      key={c}
                      animate={coinSpin ? { rotateY: 720, y: -18 } : { rotateY: 0, y: 0 }}
                      transition={{ duration: 0.5 }}
                      style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'radial-gradient(circle, #ffe066, #9a7a35)', border: '2px solid #fef08a', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#090710', fontWeight: 900, fontSize: '14px' }}
                    >
                      ☯
                    </motion.span>
                  ))}
                </section>

                <button onClick={handleCastIchingCoin} disabled={coinSpin || ichingCasts.length >= 6 || loading} style={goldBtn}>
                  {ichingCasts.length < 6 ? `🪙 Бросить монеты [${ichingCasts.length} / 6]` : '☯️ Знамение зафиксировано'}
                </button>
              </section>
            )}

            {activeTab === 'ramli' && (
              <section>
                <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginBottom: '12px' }}>
                  {[['daily', 'На день'], ['business', 'Дела'], ['love', 'Чувства']].map(([val, lbl]) => (
                    <button key={val} onClick={() => { setSpreadType(val); setRamliClicks([]); setResult(null); }} style={chip(spreadType === val)}>{lbl}</button>
                  ))}
                </section>

                <section style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', padding: '12px', borderRadius: '12px', background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(226,194,117,0.25)', marginBottom: '12px', minHeight: '88px' }}>
                  {[0, 1, 2, 3].map((mIdx) => {
                    const slice = ramliClicks.slice(mIdx * 4, mIdx * 4 + 4);
                    return (
                      <section key={mIdx} style={{ textAlign: 'center', borderRight: mIdx < 3 ? '1px dashed rgba(255,255,255,0.12)' : 'none' }}>
                        <span style={{ fontSize: '10px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Мать {mIdx + 1}</span>
                        {slice.map((g, gi) => (
                          <span key={gi} style={{ display: 'block', color: '#ffe066', fontSize: '13px', lineHeight: 1.2 }}>
                            {g % 2 === 0 ? '• •' : '•'}
                          </span>
                        ))}
                      </section>
                    );
                  })}
                </section>

                <button onClick={handleTouchRamliSand} disabled={sandPulse || ramliClicks.length >= 16 || loading} style={goldBtn}>
                  {ramliClicks.length < 16 ? `⏳ Коснуться песка [${ramliClicks.length} / 16]` : '⏳ Знамение песка зафиксировано'}
                </button>
              </section>
            )}

            {activeTab === 'ball' && (
              <section style={{ textAlign: 'center' }}>
                <input
                  type="text"
                  placeholder="Задайте вопрос Вселенной..."
                  value={ballQuestion}
                  onChange={(e) => setBallQuestion(e.target.value)}
                  style={{ width: '100%', background: 'rgba(13,10,22,0.72)', border: '1px solid rgba(226,194,117,0.35)', borderRadius: '10px', padding: '10px', color: '#fff', fontSize: '13px', marginBottom: '12px', boxSizing: 'border-box' }}
                />
                <motion.section
                  animate={ballShaking ? { rotate: [-6, 6, -6, 6, 0], scale: [1, 1.06, 1] } : {}}
                  transition={{ duration: 0.6 }}
                  onClick={handleAskMagicBall}
                  style={{ width: '130px', height: '130px', margin: '0 auto 12px', borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #7c3aed, #1e1b4b 65%, #090710)', border: '2px solid #ffe066', boxShadow: '0 0 28px rgba(168,85,247,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: '12px' }}
                >
                  <strong style={{ fontSize: '12.5px', color: '#fef08a', lineHeight: 1.3 }}>
                    {ballShaking ? '✨ Сфера туманится...' : ballAnswer || 'Коснись сферы'}
                  </strong>
                </motion.section>
              </section>
            )}

            {activeTab === 'dream' && (
              <section>
                <textarea rows={3} placeholder="Опишите образы и сюжет вашего сна..." value={dreamText} onChange={(e) => setDreamText(e.target.value)} style={{ width: '100%', background: 'rgba(13,10,22,0.72)', border: '1px solid rgba(226,194,117,0.35)', borderRadius: '10px', padding: '10px', color: '#fff', fontSize: '13px', marginBottom: '10px', boxSizing: 'border-box' }} />
                <button onClick={() => dreamText.trim() && postOracle('/api/v1/interpret-dream', { text: dreamText })} disabled={loading} style={goldBtn}>
                  {loading ? '✨ Погружаюсь в символы...' : '🌙 Истолковать сон'}
                </button>
              </section>
            )}

            {error && <p style={{ color: '#fecaca', fontSize: '13px', marginTop: '10px' }}>{error}</p>}

            {result && (
              <section style={{ marginTop: '14px', fontSize: '14px', lineHeight: 1.55 }}>
                {Array.isArray(result.cards) && (
                  <section style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                    {result.cards.map((c, i) => (
                      <span key={i} style={{ padding: '6px 10px', borderRadius: '10px', background: 'rgba(255,224,102,0.15)', border: '1px solid rgba(255,224,102,0.45)', color: '#fef08a', fontSize: '13px' }}>
                        {typeof c === 'string' ? c : c.name || c.title} {c.reversed ? '(пер.)' : ''}
                      </span>
                    ))}
                  </section>
                )}
                {result.html ? <section dangerouslySetInnerHTML={{ __html: result.html }} /> : <p style={{ whiteSpace: 'pre-wrap' }}>{result.interpretation || result.text || JSON.stringify(result, null, 2)}</p>}
              </section>
            )}
          </section>
        </section>
      )}
    </section>
  );
}
