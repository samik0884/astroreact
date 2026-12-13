import { useState, useEffect } from 'react';
import { API_BASE } from '../config/api';

const GOOD_DAYS = new Set([5, 6, 8, 11, 13, 14, 19, 21, 22, 23, 27, 28]);
const BAD_DAYS = new Set([9, 12, 15, 18, 20, 26, 29]);
const MONEY_DAYS = new Set([5, 8, 11, 13, 14, 21, 22, 27]);

const ZODIAC_HINTS = {
  Овен: 'Овен: стрижка придаст дерзости и объёма, но химическую завивку лучше отложить.',
  Телец: 'Телец: один из лучших знаков для стрижки, окрашивания и питательных масок.',
  Близнецы: 'Близнецы: лёгкие воздушные стрижки и укладки, волосы быстро отрастают.',
  Рак: 'Рак: волосы могут быть непослушными, лучше выбрать мягкий домашний уход.',
  Лев: 'Лев: роскошный объём и блеск — идеальное время для смены образа.',
  Дева: 'Дева: безупречная форма стрижки, стойкое окрашивание и уход за кожей.',
  Весы: 'Весы: гармония линий, лёгкое обновление кончиков и маникюр.',
  Скорпион: 'Скорпион: глубокое питание, маски и восстановление структуры волос.',
  Стрелец: 'Стрелец: смелые эксперименты с цветом и стилем пройдут легко.',
  Козерог: 'Козерог: стрижка укрепит корни и надолго сохранит чёткую форму.',
  Водолей: 'Водолей: день экспериментов с цветом, но классическую стрижку лучше отложить.',
  Рыбы: 'Рыбы: повышенная чувствительность — отдайте предпочтение спа-уходу и увлажнению.',
};

function getDayDetails(dayObj) {
  const ld = Number(dayObj?.lunar_day) || 5;
  const isWaxing = Boolean(dayObj?.is_waxing);
  const posText = String(dayObj?.position || '');
  const signMatch = Object.keys(ZODIAC_HINTS).find((s) => posText.includes(s)) || 'Телец';

  let status = 'Нейтральный день';
  let statusColor = '#fbbf24';
  if (GOOD_DAYS.has(ld)) {
    status = 'Благоприятно';
    statusColor = '#34d399';
  } else if (BAD_DAYS.has(ld)) {
    status = 'Не рекомендуется';
    statusColor = '#f87171';
  }

  return {
    ld,
    isWaxing,
    sign: signMatch,
    isMoney: MONEY_DAYS.has(ld),
    status,
    statusColor,
    hint: ZODIAC_HINTS[signMatch],
    haircut: isWaxing
      ? 'Сильный день роста: стрижка ускорит рост волос, укрепит корни и усилит личную харизму.'
      : 'Убывающая Луна: стрижка замедлит рост, но надолго сохранит чёткую форму и густоту.',
    color: status === 'Благоприятно'
      ? 'Пигмент ложится ровно и глубоко, оттенок надолго сохранит блеск.'
      : 'Лучше выбрать щадящее тонирование или натуральные травяные маски.',
    nails: status !== 'Не рекомендуется'
      ? 'Идеально для маникюра, педикюра и укрепления ногтевой пластины.'
      : 'Ограничьтесь бережным уходом за кутикулой без агрессивного опила.',
    skin: isWaxing
      ? 'Фаза накопления: кожа активно впитывает увлажняющие сыворотки, коллаген и витамины.'
      : 'Фаза очищения: лучшее время для детокс-масок, пилингов и лимфодренажа.',
  };
}

export default function BeautyGuideSection({ initialDate }) {
  const todayIso = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(initialDate || todayIso);
  const [days, setDays] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    const nowTime = new Date().toTimeString().slice(0, 5);
    fetch(`${API_BASE}/api/v1/lunar/beauty-week`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: selectedDate, client_time: nowTime }),
    })
      .then((r) => r.json())
      .then((res) => setDays(res?.days || []))
      .catch(() => setDays([]))
      .finally(() => setLoading(false));
  }, [selectedDate]);
  const currentDay = days[0] ? getDayDetails(days[0]) : null;
  const bestUpcoming = days.slice(1).find((d) => GOOD_DAYS.has(Number(d.lunar_day)));

  const fmtShort = (iso) => {
    const [, m, d] = (iso || '').split('-');
    return d && m ? `${d}.${m}` : iso;
  };

  const fmtWeekday = (iso) => {
    const dt = new Date(iso + 'T12:00:00');
    const wd = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'][dt.getDay()] || '';
    return `${wd}, ${fmtShort(iso)}`;
  };

  const cardBox = {
    background: 'rgba(13, 10, 22, 0.65)',
    border: '1px solid rgba(255, 255, 255, 0.14)',
    borderRadius: '14px',
    padding: '12px',
    marginBottom: '10px',
  };

  return (
    <section style={{ marginTop: '14px' }}>
      <section style={{ ...cardBox, borderLeft: '3px solid #ffe066', color: '#e2e8f0', fontSize: '13px', lineHeight: 1.5 }}>
        💇 <strong style={{ color: '#ffe066' }}>Лунный Бьюти-Гид</strong> — подбор лучших дней для стрижки, окрашивания и ухода по фазам Луны.
      </section>

      <section style={cardBox}>
        <span style={{ display: 'block', fontSize: '12px', color: '#cbd5e1', marginBottom: '6px' }}>Выберите дату визита:</span>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
          style={{ width: '100%', padding: '10px', borderRadius: '10px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(226,194,117,0.35)', color: '#fff', fontSize: '13.5px', boxSizing: 'border-box' }}
        />
      </section>

      <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
        <button
          type="button"
          onClick={() => setSelectedDate(todayIso)}
          style={{ padding: '11px', borderRadius: '12px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
        >
          📅 Сегодня
        </button>
        <button
          type="button"
          onClick={() => bestUpcoming && setSelectedDate(bestUpcoming.date)}
          style={{ padding: '11px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.16)', border: '1px solid rgba(52, 211, 153, 0.5)', color: '#6ee7b7', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}
        >
          ✨ Ближайший лучший {bestUpcoming ? `(${fmtShort(bestUpcoming.date)})` : ''}
        </button>
      </section>

      {loading ? (
        <p style={{ textAlign: 'center', color: '#ffe066', padding: '16px' }}>✨ Считываю лунные ритмы...</p>
      ) : currentDay && (
        <section style={{ ...cardBox, border: `1.5px solid ${currentDay.statusColor}`, boxShadow: `0 0 20px ${currentDay.statusColor}22` }}>
          <section style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <strong style={{ fontSize: '16px', color: '#ffe066' }}>🌕 {currentDay.ld}-й Лунный день</strong>
            <span style={{ padding: '5px 11px', borderRadius: '99px', fontSize: '12px', fontWeight: 700, border: `1px solid ${currentDay.statusColor}`, color: currentDay.statusColor, background: 'rgba(0,0,0,0.35)' }}>
              {currentDay.status}
            </span>
          </section>

          <section style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
            <span style={{ padding: '5px 10px', borderRadius: '99px', fontSize: '12px', background: 'rgba(255,255,255,0.07)', color: '#e2e8f0' }}>
              {currentDay.isWaxing ? '🌒 Растущая Луна' : '🌘 Убывающая Луна'}
            </span>
            <span style={{ padding: '5px 10px', borderRadius: '99px', fontSize: '12px', background: 'rgba(255,255,255,0.07)', color: '#fef08a' }}>
              ♈ Луна в знаке: {currentDay.sign}
            </span>
            {currentDay.isMoney && (
              <span style={{ padding: '5px 10px', borderRadius: '99px', fontSize: '12px', background: 'rgba(255,224,102,0.16)', border: '1px solid rgba(255,224,102,0.45)', color: '#ffe066', fontWeight: 600 }}>
                💰 Денежная стрижка
              </span>
            )}
          </section>

          <p style={{ margin: '0 0 12px', padding: '10px', borderRadius: '10px', background: 'rgba(168,85,247,0.14)', border: '1px solid rgba(168,85,247,0.35)', fontSize: '12.5px', lineHeight: 1.45, color: '#f3e8ff' }}>
            ✨ {currentDay.hint}
          </p>

          <section style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', lineHeight: 1.5 }}>
            <p style={{ margin: 0 }}><strong style={{ color: '#ffe066' }}>✂️ Стрижка и форма:</strong> {currentDay.haircut}</p>
            <p style={{ margin: 0 }}><strong style={{ color: '#f472b6' }}>🎨 Окрашивание:</strong> {currentDay.color}</p>
            <p style={{ margin: 0 }}><strong style={{ color: '#60a5fa' }}>💅 Маникюр и уход:</strong> {currentDay.nails}</p>
            <p style={{ margin: 0 }}><strong style={{ color: '#34d399' }}>🧴 Кожа и тело:</strong> {currentDay.skin}</p>
          </section>
        </section>
      )}

      {days.length > 1 && (
        <section style={cardBox}>
          <strong style={{ display: 'block', fontSize: '13.5px', color: '#ffe066', marginBottom: '10px' }}>
            📅 Прогноз на 7 дней (нажмите на дату для разбора)
          </strong>
          {days.slice(1).map((d) => {
            const info = getDayDetails(d);
            return (
              <button
                key={d.date}
                type="button"
                onClick={() => { setSelectedDate(d.date); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                style={{
                  width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '9px 6px', background: 'transparent', border: 'none',
                  borderBottom: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer', fontSize: '12.5px',
                }}
              >
                <span style={{ color: '#e2e8f0' }}>
                  {fmtWeekday(d.date)} • <strong>{info.ld} л.д.</strong> ({info.sign})
                </span>
                <span style={{ color: info.statusColor, fontWeight: 700 }}>{info.status} →</span>
              </button>
            );
          })}
        </section>
      )}
    </section>
  );
}
