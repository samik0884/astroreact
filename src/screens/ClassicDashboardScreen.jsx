import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { API_BASE } from '../config/api';

function getZodiacLabel(dateStr) {
  const [, m, d] = (dateStr || '1993-04-23').split('-').map(Number);
  if ((m === 3 && d >= 21) || (m === 4 && d <= 19)) return ['♈', 'Овен'];
  if ((m === 4 && d >= 20) || (m === 5 && d <= 20)) return ['♉', 'Телец'];
  if ((m === 5 && d >= 21) || (m === 6 && d <= 20)) return ['♊', 'Близнецы'];
  if ((m === 6 && d >= 21) || (m === 7 && d <= 22)) return ['♋', 'Рак'];
  if ((m === 7 && d >= 23) || (m === 8 && d <= 22)) return ['♌', 'Лев'];
  if ((m === 8 && d >= 23) || (m === 9 && d <= 22)) return ['♍', 'Дева'];
  if ((m === 9 && d >= 23) || (m === 10 && d <= 22)) return ['♎', 'Весы'];
  if ((m === 10 && d >= 23) || (m === 11 && d <= 21)) return ['♏', 'Скорпион'];
  if ((m === 11 && d >= 22) || (m === 12 && d <= 21)) return ['♐', 'Стрелец'];
  if ((m === 12 && d >= 22) || (m === 1 && d <= 19)) return ['♑', 'Козерог'];
  if ((m === 1 && d >= 20) || (m === 2 && d <= 18)) return ['♒', 'Водолей'];
  return ['♓', 'Рыбы'];
}

function getEasternTotem(dateStr) {
  const year = Number((dateStr || '1993-04-23').split('-')[0]) || 1993;
  const animals = [
    ['🐒', 'Обезьяна'], ['🐓', 'Петух'], ['🐕', 'Собака'], ['🐖', 'Кабан'],
    ['🐀', 'Крыса'], ['🐂', 'Бык'], ['🐅', 'Тигр'], ['🐇', 'Кролик'],
    ['🐉', 'Дракон'], ['🐍', 'Змея'], ['🐎', 'Лошадь'], ['🐐', 'Коза'],
  ];
  return animals[year % 12];
}

export default function ClassicDashboardScreen() {
  const navigate = useNavigate();
  const saved = JSON.parse(localStorage.getItem('user_birth_data') || '{}');
  const userName = saved.name || window.Telegram?.WebApp?.initDataUnsafe?.user?.first_name || 'Путник';
  const userCity = saved.city || 'Москва';
  const birthDate = saved.date || '1993-04-23';
  const [zIcon, zName] = getZodiacLabel(birthDate);
  const [eIcon, eName] = getEasternTotem(birthDate);

  const [bio, setBio] = useState({ physical: 88, emotional: 64, intellectual: 92 });

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    fetch(`${API_BASE}/api/v1/astrology/biorhythms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        birthdate: birthDate,
        gender: saved.gender || 'woman',
        target_date: today,
        tz_offset: -new Date().getTimezoneOffset() / 60,
      }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (d && typeof d.physical === 'number') {
          setBio({
            physical: Math.round(d.physical),
            emotional: Math.round(d.emotional),
            intellectual: Math.round(d.intellectual),
          });
        }
      })
      .catch(() => {});
  }, [birthDate]);
  const crystalGlass = {
    background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.015) 100%)',
    backdropFilter: 'blur(5px)',
    WebkitBackdropFilter: 'blur(5px)',
    borderTop: '1px solid rgba(255, 255, 255, 0.52)',
    borderLeft: '1px solid rgba(255, 255, 255, 0.38)',
    borderRight: '1px solid rgba(255, 255, 255, 0.12)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
    borderRadius: '18px',
    padding: '14px',
    boxShadow: '0 18px 36px -8px rgba(0, 0, 0, 0.65), inset 0 1px 1px rgba(255, 255, 255, 0.45)',
  };

  const goldCrystal = {
    ...crystalGlass,
    background: 'linear-gradient(135deg, rgba(255, 224, 102, 0.13) 0%, rgba(168, 85, 247, 0.05) 100%)',
    borderTop: '1px solid rgba(255, 235, 150, 0.78)',
    borderLeft: '1px solid rgba(255, 235, 150, 0.52)',
    boxShadow: '0 20px 40px -8px rgba(226, 194, 117, 0.22), inset 0 1px 2px rgba(255, 255, 255, 0.55)',
  };

  const renderBar = (label, val, color) => (
    <section style={{ marginBottom: '10px' }}>
      <p style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', margin: '0 0 4px' }}>
        <span style={{ color: '#e2e8f0' }}>{label}</span>
        <strong style={{ color }}>{val}%</strong>
      </p>
      <section style={{ height: '7px', borderRadius: '99px', background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
        <section style={{ width: `${Math.max(5, Math.min(100, val))}%`, height: '100%', background: color, borderRadius: '99px', boxShadow: `0 0 10px ${color}` }} />
      </section>
    </section>
  );

  return (
    <section style={{ padding: '14px', color: '#fff', paddingBottom: '92px' }}>
      <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ ...crystalGlass, textAlign: 'center', marginBottom: '12px' }}>
        <strong style={{ fontSize: '17px', color: '#ffe066', display: 'block' }}>Приветствую, {userName}! 🔮</strong>
        <span style={{ fontSize: '12px', color: '#cbd5e1', display: 'block', marginTop: '4px' }}>
          {zIcon} {zName} • {eIcon} {eName} • 📍 {userCity}
        </span>
      </motion.section>

      <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
        <section style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <motion.section whileTap={{ scale: 0.96 }} onClick={() => navigate('/my-day')} style={{ ...crystalGlass, textAlign: 'center', cursor: 'pointer' }}>
            <span style={{ fontSize: '28px', display: 'block', marginBottom: '4px' }}>{zIcon}</span>
            <strong style={{ fontSize: '14px', color: '#ffe066', display: 'block' }}>{zName}</strong>
            <span style={{ fontSize: '11px', color: '#cbd5e1' }}>Прогноз суток →</span>
          </motion.section>

          <motion.section whileTap={{ scale: 0.96 }} onClick={() => navigate('/my-day')} style={{ ...crystalGlass, textAlign: 'center', cursor: 'pointer' }}>
            <span style={{ fontSize: '28px', display: 'block', marginBottom: '4px' }}>{eIcon}</span>
            <strong style={{ fontSize: '14px', color: '#d8b4fe', display: 'block' }}>{eName}</strong>
            <span style={{ fontSize: '11px', color: '#cbd5e1' }}>Восточный цикл →</span>
          </motion.section>
        </section>

        <motion.section whileTap={{ scale: 0.96 }} onClick={() => navigate('/artifact-workshop')} style={{ ...goldCrystal, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
          <strong style={{ fontSize: '14px', color: '#fef08a', textAlign: 'center' }}>🧿 Талисман Дня</strong>
          <section style={{ width: '92px', height: '140px', borderRadius: '14px', border: '1px solid rgba(255,235,150,0.55)', background: 'radial-gradient(circle, rgba(168,85,247,0.38), rgba(9,7,16,0.85))', boxShadow: '0 8px 20px rgba(0,0,0,0.6), inset 0 1px 1px rgba(255,255,255,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '36px' }}>
            ✡️
          </section>
          <strong style={{ fontSize: '12px', color: '#ffe066' }}>Создать обои →</strong>
        </motion.section>
      </section>

      <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={crystalGlass}>
        <strong style={{ fontSize: '14px', color: '#ffe066', display: 'block', marginBottom: '10px' }}>
          📊 Кривые Биологической Активности
        </strong>
        {renderBar('🏃 Физическая энергия', bio.physical, '#f43f5e')}
        {renderBar('💙 Эмоциональный баланс', bio.emotional, '#3b82f6')}
        {renderBar('🧠 Интеллектуальный тонус', bio.intellectual, '#10b981')}
        <button
          onClick={() => navigate('/my-day')}
          style={{ width: '100%', marginTop: '6px', padding: '10px', borderRadius: '12px', borderTop: '1px solid rgba(255,235,150,0.6)', borderLeft: '1px solid rgba(255,235,150,0.4)', borderRight: '1px solid rgba(255,255,255,0.1)', borderBottom: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,224,102,0.12)', color: '#fef08a', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
        >
          Посмотреть подробнее →
        </button>
      </motion.section>
    </section>
  );
}
