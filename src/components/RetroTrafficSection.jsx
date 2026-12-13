import { useState, useEffect } from 'react';
import { API_BASE } from '../config/api';

const PLANET_ADVICE = {
  Mercury: {
    direct: 'Путь открыт для переговоров, подписания контрактов, обучения, поездок и покупки гаджетов.',
    retro: 'Возможны сбои техники, задержки в дороге и путаница в документах. Перепроверяйте договоры и делайте резервные копии.',
    shadow: 'Меркурий входит в тень петли: не спешите с крупными покупками электроники и внимательно читайте мелкий шрифт.',
  },
  Venus: {
    direct: 'Благоприятное время для свиданий, творчества, крупных покупок для души и гармонизации отношений.',
    retro: 'Переоценка чувств и возврат людей из прошлого. Лучше не принимать импульсивных решений в любви и финансах.',
    shadow: 'Тень Венеры: прислушивайтесь к истинным желаниям сердца и избегайте спонтанных трат на имидж.',
  },
  Mars: {
    direct: 'Отличный период для активных шагов, спорта, запуска новых проектов и смелых инициатив.',
    retro: 'Энергия направлена внутрь: завершайте старые задачи, избегайте конфликтов и не форсируйте события.',
    shadow: 'Тень Марса: распределяйте силы разумно, возможны скрытые препятствия при старте новых дел.',
  },
  Jupiter: {
    direct: 'Время масштабирования, обучения, дальних поездок и щедрых возможностей для роста.',
    retro: 'Время переосмыслить стратегию, вернуться к отложенному обучению и укрепить внутренние опоры.',
    shadow: 'Тень Юпитера: проверяйте юридические детали и не давайте завышенных обещаний.',
  },
  Saturn: {
    direct: 'Фундамент крепок: дисциплина, планирование и долгосрочные обязательства принесут надёжный результат.',
    retro: 'Кармическая ревизия границ и целей: наведите порядок в делах и доведите начатое до конца.',
    shadow: 'Проверка на дисциплину и зрелость: не берите на себя лишних обещаний.',
  },
};

function fmtRuDate(iso) {
  if (!iso) return '';
  const months = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const [, m, d] = iso.split('-').map(Number);
  return d && m ? `${d} ${months[m - 1]}` : iso;
}

export default function RetroTrafficSection({ initialDate }) {
  const todayIso = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(initialDate || todayIso);
  const [planets, setPlanets] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE}/api/v1/astro/retro-status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: selectedDate }),
    })
      .then((r) => r.json())
      .then((res) => setPlanets(res?.planets || []))
      .catch(() => setPlanets([]))
      .finally(() => setLoading(false));
  }, [selectedDate]);
  const byKey = (k) => planets.find((p) => p.key === k) || {};
  const merc = byKey('Mercury');
  const ven = byKey('Venus');
  const mars = byKey('Mars');
  const jup = byKey('Jupiter');

  const nearestRetro = planets.find((p) => p.retro && p.next_turn);

  const traffic = [
    {
      icon: '📱', label: 'Техника',
      state: merc.retro ? 'Нельзя' : merc.shadow ? 'Осторожно' : 'Можно',
      color: merc.retro ? '#f87171' : merc.shadow ? '#fbbf24' : '#34d399',
    },
    {
      icon: '📝', label: 'Сделки',
      state: merc.retro || jup.retro ? 'Осторожно' : 'Можно',
      color: merc.retro || jup.retro ? '#fbbf24' : '#34d399',
    },
    {
      icon: '💍', label: 'Отношения',
      state: ven.retro ? 'Осторожно' : 'Можно',
      color: ven.retro ? '#fbbf24' : '#34d399',
    },
    {
      icon: '🚀', label: 'Старт дел',
      state: mars.retro ? 'Нельзя' : merc.retro || jup.retro ? 'Осторожно' : 'Можно',
      color: mars.retro ? '#f87171' : merc.retro || jup.retro ? '#fbbf24' : '#34d399',
    },
  ];

  const cardBox = {
    background: 'rgba(13, 10, 22, 0.65)',
    border: '1px solid rgba(255, 255, 255, 0.14)',
    borderRadius: '14px',
    padding: '12px',
    marginBottom: '10px',
  };

  return (
    <section>
      <section style={{ ...cardBox, borderLeft: '3px solid #ffe066', color: '#e2e8f0', fontSize: '13px', lineHeight: 1.5 }}>
        ⚡ <strong style={{ color: '#ffe066' }}>Ретроградные Планеты</strong> — космический светофор для важных покупок, договоров и отношений.
      </section>

      <section style={cardBox}>
        <span style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '6px' }}>Проверить статус планет на дату:</span>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
          style={{ width: '100%', padding: '10px', borderRadius: '10px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(226,194,117,0.35)', color: '#fff', fontSize: '13.5px', boxSizing: 'border-box' }}
        />
      </section>

      <section style={{ display: 'grid', gridTemplateColumns: nearestRetro ? '1fr 1.35fr' : '1fr', gap: '8px', marginBottom: '12px' }}>
        <button
          type="button"
          onClick={() => setSelectedDate(todayIso)}
          style={{ padding: '11px', borderRadius: '12px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
        >
          📅 Сегодня
        </button>
        {nearestRetro && (
          <button
            type="button"
            onClick={() => setSelectedDate(nearestRetro.next_turn)}
            style={{ padding: '11px', borderRadius: '12px', background: 'rgba(255, 224, 102, 0.14)', border: '1px solid rgba(255, 224, 102, 0.5)', color: '#ffe066', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}
          >
            ☀️ Выход {nearestRetro.name} ({fmtRuDate(nearestRetro.next_turn)})
          </button>
        )}
      </section>

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '12px' }}>
        {traffic.map((t) => (
          <section key={t.label} style={{ ...cardBox, padding: '10px 4px', marginBottom: 0, textAlign: 'center' }}>
            <span style={{ fontSize: '16px', display: 'block', marginBottom: '4px' }}>{t.icon}</span>
            <span style={{ fontSize: '11px', color: '#cbd5e1', display: 'block', marginBottom: '3px' }}>{t.label}</span>
            <strong style={{ fontSize: '11.5px', color: t.color }}>{t.state}</strong>
          </section>
        ))}
      </section>

      {loading ? (
        <p style={{ textAlign: 'center', color: '#ffe066', padding: '16px' }}>✨ Вычисляю петли планет...</p>
      ) : (
        planets.map((p) => {
          const isRetro = Boolean(p.retro);
          const isShadow = !isRetro && Boolean(p.shadow);
          const accent = isRetro ? '#fbbf24' : isShadow ? '#f59e0b' : '#34d399';
          const badgeText = isRetro
            ? `Ретро • до ${fmtRuDate(p.next_turn)}`
            : isShadow
              ? `Тень петли • разворот ${fmtRuDate(p.next_turn)}`
              : `Директ • до ${fmtRuDate(p.next_turn)}`;
          const adviceMap = PLANET_ADVICE[p.key] || {};
          const text = isRetro ? (adviceMap.retro || p.desc) : isShadow ? (adviceMap.shadow || p.desc) : (adviceMap.direct || p.desc);

          return (
            <section key={p.key} style={{ ...cardBox, border: `1px solid ${accent}66` }}>
              <section style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                <strong style={{ fontSize: '15px', color: '#ffe066' }}>{p.glyph} {p.name}</strong>
                <span style={{ padding: '4px 10px', borderRadius: '99px', fontSize: '11.5px', fontWeight: 700, border: `1px solid ${accent}`, color: accent, background: 'rgba(0,0,0,0.35)', whiteSpace: 'nowrap' }}>
                  {badgeText}
                </span>
              </section>
              {text && <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.5, color: '#f1f5f9' }}>{text}</p>}
              {isRetro && (
                <section style={{ marginTop: '10px' }}>
                  <p style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: '#fbbf24', margin: '0 0 4px' }}>
                    <span>Пройдено {p.progress || 5}% петли</span>
                    <span>Осталось {p.days_left} дн.</span>
                  </p>
                  <section style={{ height: '6px', borderRadius: '99px', background: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
                    <section style={{ width: `${Math.max(4, p.progress || 5)}%`, height: '100%', background: '#fbbf24', borderRadius: '99px' }} />
                  </section>
                </section>
              )}
            </section>
          );
        })
      )}
    </section>
  );
}
