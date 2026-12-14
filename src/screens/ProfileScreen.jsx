import CityAutocompleteInput from '../components/shared/CityAutocompleteInput';
import { getCircleList, saveCircleList, syncCircleFromTelegramCloud } from '../utils/circleStorage';
import { useState, useEffect } from 'react';
import { API_BASE } from '../config/api';
import { initAdsgramScript, showRewardedAd } from '../utils/adsgram';
import { isMagicFxEnabled, setMagicFxEnabled } from '../components/MagicEffectsLayer';



function getUserId() {
  const tgId = window.Telegram?.WebApp?.initDataUnsafe?.user?.id;
  if (tgId) return tgId;
  let guestId = localStorage.getItem('grimoire_guest_id');
  if (!guestId) {
    guestId = String(-Math.floor(100000000 + Math.random() * 899999999));
    localStorage.setItem('grimoire_guest_id', guestId);
  }
  return parseInt(guestId, 10);
}

export default function ProfileScreen({ onBack }) {
  const [tab, setTab] = useState('grid');
  const [crystals, setCrystals] = useState(0);
  const [adFreeDays, setAdFreeDays] = useState(0);
  const [toast, setToast] = useState('');
  const [saving, setSaving] = useState(false);
  const [fxOn, setFxOn] = useState(isMagicFxEnabled);


  const savedLocal = JSON.parse(localStorage.getItem('user_birth_data') || '{}');
  const [profile, setProfile] = useState({
    name: savedLocal.name || '',
    gender: savedLocal.gender || 'woman',
    date: savedLocal.date || '1993-04-23',
    time: savedLocal.time || '12:00',
    city: savedLocal.city || 'Москва',
    notify_time: savedLocal.notify_time || '09:00',
  });

  const [orderState, setOrderState] = useState({ streak: 0, last_date: '', ads_today: 0 });
  const [circle, setCircle] = useState(() => getCircleList());
  const [newFam, setNewFam] = useState({ name: '', gender: 'woman', date: '', time: '12:00', city: '' });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };
  const syncAll = async () => {
    const userId = getUserId();
    const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
    try {
      const res = await fetch(`${API_BASE}/api/v1/user/get-balance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, username: tgUser?.username || '', first_name: tgUser?.first_name || '' }),
      });
      const data = await res.json();
      if (data.status === 'ok') {
        setCrystals(data.crystals || 0);
        setAdFreeDays(data.ad_free ? data.ad_free_days || 1 : 0);
        if (data.profile?.birth_date) {
          const synced = {
            name: data.profile.first_name || profile.name,
            gender: data.profile.gender || profile.gender,
            date: data.profile.birth_date,
            time: data.profile.birth_time || '12:00',
            city: data.profile.birth_city || 'Москва',
            notify_time: data.profile.notify_time || '09:00',
          };
          setProfile(synced);
          localStorage.setItem('user_birth_data', JSON.stringify(synced));
        }
      }
      const ordRes = await fetch(`${API_BASE}/api/v1/user/order-status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId }),
      });
      const ordData = await ordRes.json();
      if (ordData.status === 'ok') setOrderState(ordData);
    } catch (e) {}
  };

  useEffect(() => {
    initAdsgramScript();
    syncAll();
    syncCircleFromTelegramCloud((cloudList) => setCircle(cloudList));
  }, []);

  const [adCountdown, setAdCountdown] = useState(0);

  const handleWatchAdReward = async () => {
    await showRewardedAd({
      userId: getUserId(),
      adFree: false,
      onProgress: (sec) => setAdCountdown(sec),
      onComplete: async () => {
        try {
          const res = await fetch(`${API_BASE}/api/v1/user/ad-reward`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: getUserId() }),
          });
          const data = await res.json();
          if (data.status === 'limit') {
            notify(`⏳ ${data.message}`);
          } else if (data.rewarded) {
            setCrystals(data.crystals ?? crystals + 1);
            notify('💎 Награда получена: +1 кристалл за 3 просмотра!');
          } else {
            notify(`🎬 Просмотрено ${data.progress}/3 роликов до +1 💎`);
          }
          syncAll();
        } catch (e) {}
      },
    });
  };


  const handleSaveProfile = async () => {
    if (!profile.date || !profile.city) {
      notify('⚠️ Укажите дату и город рождения');
      return;
    }
    setSaving(true);
    localStorage.setItem('user_birth_data', JSON.stringify(profile));
    localStorage.setItem('destinyForm', JSON.stringify({ date: profile.date, time: profile.time, gender: profile.gender }));
    try {
      await fetch(`${API_BASE}/api/v1/user/save-profile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: getUserId(),
          first_name: profile.name,
          gender: profile.gender,
          birth_date: profile.date,
          birth_time: profile.time,
          birth_city: profile.city,
          notify_time: profile.notify_time,
          tz_offset: -new Date().getTimezoneOffset() / 60,
        }),
      });
      notify('✨ Свиток личных данных запечатан!');
    } catch (e) {
      notify('✅ Сохранено локально на устройстве');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProfile = async () => {
    const ok = window.confirm('Вы уверены, что хотите навсегда удалить ваши личные данные (дату, время, город рождения и Круг Близких) с сервера и с этого устройства?');
    if (!ok) return;
    setSaving(true);
    try {
      await fetch(`${API_BASE}/api/v1/user/delete-profile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: getUserId() }),
      });
    } catch (e) {}
    localStorage.removeItem('user_birth_data');
    localStorage.removeItem('destinyForm');
    saveCircleList([]);
    setCircle([]);
    setProfile({ name: '', gender: 'woman', date: '', time: '12:00', city: '', notify_time: '09:00' });
    setSaving(false);
    notify('🗑️ Ваши личные данные полностью удалены');
  };


  const handleCheckin = async () => {
    await showRewardedAd({
      userId: getUserId(),
      adFree: adFreeDays > 0,
      onProgress: (sec) => setAdCountdown(sec),
      onComplete: async () => {
        try {
          const res = await fetch(`${API_BASE}/api/v1/user/order-checkin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: getUserId() }),
          });
          const data = await res.json();
          if (data.limit_reached) {
            notify('⏳ Суточный лимит просмотров Алтаря исчерпан');
          } else if (data.status === 'ok') {
            setOrderState(data);
            syncAll();
            notify(data.milestone_msg || `🔥 Огонь поддержан! (${data.ads_today || 3}/3)`);
          }
        } catch (e) {}
      },
    });
  };

  const buyWithStars = async (itemId) => {
    const tg = window.Telegram?.WebApp;
    const tgId = tg?.initDataUnsafe?.user?.id;
    if (!tgId) {
      notify('📱 Оплата Stars доступна внутри Telegram');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/v1/stars/create-invoice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: tgId, item_id: itemId, is_gift: false }),
      });
      const data = await res.json();
      if (data.invoice_url && tg?.openInvoice) {
        tg.openInvoice(data.invoice_url, (status) => {
          if (status === 'paid') setTimeout(syncAll, 800);
        });
      }
    } catch (e) {}
  };

  const SANCTUM_TOOLS = [
    { id: 'sigil', icon: '🧿', title: 'Генератор Сигилы Дня', desc: 'Личный защитный оберег и заставка 1080×1920' },
    { id: 'saros', icon: '🌀', title: 'Колесо Сароса (18.6 лет)', desc: 'Кармическая спираль Узлов каждые 9 и 18 лет' },
    { id: 'compass', icon: '🧭', title: 'Астральный Компас Суток', desc: 'Удачные и опасные часы дня по твоим домам' },
    { id: 'shadow', icon: '🌑', title: 'Зеркало Тени на Сегодня', desc: 'Радар скрытых уязвимостей (Лилит, Хирон, Сатурн)' },
    { id: 'fortune', icon: '🍀', title: 'Золотое Окно Фортуны', desc: 'Точный 2-часовой портал месяца по Парсу Фортуны' },
    { id: 'twin', icon: '👥', title: 'Теневой Двойник', desc: 'Глубинный психоанализ Лилит, Плутона и тайной силы' },
    { id: 'window30', icon: '📆', title: 'Окно Силы на 30 дней', desc: 'Сканер лучших и опасных дней месяца по транзитам' },
    { id: 'stars', icon: '⭐', title: 'Звезда Магов', desc: 'Соединения карты с Сириусом, Регулом и Спикой' },
    { id: 'eclipse', icon: '🌒', title: 'Врата Затмений и Порталов', desc: 'Точный дом карты, где произойдёт переворот' },
    { id: 'god', icon: '🏛️', title: 'Астро-Архетип: Древний Бог', desc: 'Твой мифологический покровитель по силе планет' },
  ];

  const isSanctumUnlocked = getUserId() === 7578047295 || (orderState.streak || 0) >= 30;
  const daysLeft = Math.max(0, 30 - (orderState.streak || 0));

  const getSarosCycles = () => {
    const bDate = new Date(profile.date || '1993-04-23');
    if (isNaN(bDate.getTime())) return [];
    const HALF_SAROS = 3398.9 * 86400000;
    const labels = [
      [1, '9.3 года', 'Первая Противофаза Узлов'],
      [2, '18.6 лет', '1-е Возвращение Узлов (Сарос)'],
      [3, '27.9 лет', 'Вторая Противофаза Узлов'],
      [4, '37.2 лет', '2-е Возвращение Узлов (Сарос)'],
      [5, '46.5 лет', 'Третья Противофаза Узлов'],
      [6, '55.8 лет', '3-е Возвращение Узлов (Сарос)'],
    ];
    return labels.map(([m, age, title]) => ({
      age,
      title,
      dateStr: new Date(bDate.getTime() + m * HALF_SAROS).toLocaleDateString('ru-RU'),
    }));
  };
  const glass = {
    background: 'rgba(18, 22, 38, 0.48)',
    backdropFilter: 'blur(6px)',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    borderRadius: '16px',
    padding: '14px',
  };

  const field = {
    width: '100%',
    background: 'rgba(13, 10, 22, 0.65)',
    border: '1px solid rgba(226, 194, 117, 0.35)',
    borderRadius: '10px',
    padding: '9px 11px',
    color: '#fff',
    fontSize: '13px',
    boxSizing: 'border-box',
  };

  const goldBtn = {
    width: '100%',
    padding: '12px',
    borderRadius: '12px',
    border: '1px solid rgba(250, 204, 21, 0.5)',
    background: 'linear-gradient(135deg, rgba(226,194,117,0.35), rgba(168,85,247,0.35))',
    color: '#fef08a',
    fontWeight: 700,
    fontSize: '14px',
    cursor: 'pointer',
  };

  const SHOP_ITEMS = [
    ['crystals_30', '🔹 Горсть Кристаллов (30 шт.)', '100 ⭐'],
    ['crystals_70', '🔮 Мешочек Кристаллов (70 шт.)', '200 ⭐'],
    ['crystals_180', '👑 Большой запас (180 шт.)', '450 ⭐'],
    ['noads_1m', '🛡️ Без рекламы на 1 месяц', '100 ⭐'],
    ['noads_1y', '👑 Без рекламы на 1 год', '300 ⭐'],
  ];

  return (
    <div style={{ padding: '16px', color: '#fff', paddingBottom: '96px' }}>
      {toast && <div style={{ position: 'fixed', bottom: '84px', left: '50%', transform: 'translateX(-50%)', zIndex: 99, background: '#161224', border: '1px solid #facc15', color: '#fef08a', padding: '9px 16px', borderRadius: '12px', fontSize: '13px' }}>{toast}</div>}

      <div style={{ textAlign: 'center', marginBottom: '14px' }}>
        <span style={{ fontSize: '19px', fontWeight: 700, color: '#facc15' }}>👤 Профиль Хранителя</span>
      </div>

      {tab !== 'grid' && <button onClick={() => setTab('grid')} style={{ ...glass, width: '100%', marginBottom: '12px', color: '#facc15', fontWeight: 600, cursor: 'pointer' }}>← Все разделы Профиля</button>}

      {tab === 'grid' && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <button onClick={() => setTab('personal')} style={{ ...glass, textAlign: 'left', cursor: 'pointer' }}><strong style={{ color: '#facc15', fontSize: '14px' }}>👤 Личные данные</strong><p style={{ fontSize: '11px', color: '#94a3b8', margin: '3px 0 0' }}>Дата, время и город</p></button>
            <button onClick={() => setTab('family')} style={{ ...glass, textAlign: 'left', cursor: 'pointer' }}><strong style={{ color: '#facc15', fontSize: '14px' }}>💞 Близкие люди</strong><p style={{ fontSize: '11px', color: '#94a3b8', margin: '3px 0 0' }}>Круг Звёзд ({circle.length})</p></button>
            <button onClick={() => setTab('shop')} style={{ ...glass, gridColumn: '1 / -1', textAlign: 'left', cursor: 'pointer', borderColor: 'rgba(250,204,21,0.45)' }}><strong style={{ color: '#fef08a', fontSize: '14px' }}>💎 Магазин Кристаллов</strong><p style={{ fontSize: '11px', color: '#cbd5e1', margin: '3px 0 0' }}>Пополнение и VIP без рекламы за Stars ⭐</p></button>
          </section>
          {adCountdown > 0 && (
            <section style={{ ...glass, textAlign: 'center', borderColor: '#ffe066', color: '#fef08a', fontWeight: 700 }}>
              📺 Эфир Adsgram: осталось {adCountdown} сек...
            </section>
          )}

          <button onClick={handleWatchAdReward} style={{ ...glass, width: '100%', textAlign: 'left', cursor: 'pointer', borderColor: 'rgba(167,139,250,0.45)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>
              <strong style={{ color: '#e9d5ff', fontSize: '14px', display: 'block' }}>🎬 Добыть Кристаллы (Реклама)</strong>
              <span style={{ fontSize: '11px', color: '#94a3b8' }}>3 просмотра = +1 💎 (до 2 💎 в сутки)</span>
            </span>
            <strong style={{ color: '#ffe066', fontSize: '13px' }}>Смотреть →</strong>
          </button>
          <section
            onClick={() => {
              const next = !fxOn;
              setFxOn(next);
              setMagicFxEnabled(next);
              notify(next ? '✨ Магия частиц и падающих звёзд включена' : '🌙 Режим спокойного экрана включён');
            }}
            style={{ ...glass, marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
          >
            <section>
              <strong style={{ fontSize: '13.5px', color: '#fef08a', display: 'block' }}>✨ Магия частиц и звёзд</strong>
              <span style={{ fontSize: '11px', color: '#94a3b8' }}>Дымка, искры тапов и падающие звёзды</span>
            </section>
            <span style={{ padding: '5px 12px', borderRadius: '99px', fontSize: '12px', fontWeight: 700, border: fxOn ? '1px solid #34d399' : '1px solid #64748b', color: fxOn ? '#34d399' : '#94a3b8', background: 'rgba(0,0,0,0.35)' }}>
              {fxOn ? 'ВКЛ' : 'ВЫКЛ'}
            </span>
          </section>


          <section style={glass}>
            <p style={{ display: 'flex', justifyContent: 'space-between', margin: '0 0 8px', fontWeight: 700, color: '#facc15' }}><span>🕯 Алтарь Посвящения</span><span>{orderState.streak || 0} / 30 дн.</span></p>
            <button onClick={handleCheckin} style={goldBtn}>🎬 Зажечь огонь дня (+1 💎 и зачёт серии)</button>
            <section style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: '4px', marginTop: '10px' }}>
              {Array.from({ length: 30 }, (_, i) => <span key={i} style={{ height: '26px', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', background: i + 1 <= (orderState.streak || 0) ? 'rgba(250,204,21,0.28)' : 'rgba(255,255,255,0.05)', border: '1px solid rgba(250,204,21,0.35)', color: '#fef08a' }}>{i + 1 <= (orderState.streak || 0) ? '🔥' : i + 1}</span>)}
            </section>
            <button onClick={() => setTab('sanctum')} style={{ width: '100%', marginTop: '12px', padding: '12px', borderRadius: '12px', cursor: 'pointer', background: 'rgba(108,92,231,0.25)', border: '1px solid #facc15', color: '#fef08a', fontWeight: 700, display: 'flex', justifyContent: 'space-between' }}>
              <span>🔮 Тайная Комната (10 ритуалов)</span><span>{isSanctumUnlocked ? '🗝️' : '🔒'}</span>
            </button>
          </section>
        </section>
      )}

      {tab === 'personal' && (
        <section style={{ ...glass, display: 'flex', flexDirection: 'column', gap: '10px', position: 'relative', zIndex: 20 }}>
          <input type="text" placeholder="Ваше имя" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} style={field} />
          <input type="date" value={profile.date} onChange={(e) => setProfile({ ...profile, date: e.target.value })} style={field} />
          <input type="time" value={profile.time} onChange={(e) => setProfile({ ...profile, time: e.target.value })} style={field} />
          <CityAutocompleteInput
            value={profile.city}
            placeholder="Город рождения"
            onChange={(val) => setProfile({ ...profile, city: val })}
            onSelectCity={({ city, lat, lon }) => setProfile({ ...profile, city, lat, lon })}
          />
          <select value={profile.gender} onChange={(e) => setProfile({ ...profile, gender: e.target.value })} style={field}><option value="woman" style={{ color: '#000' }}>Женщина ♀️</option><option value="man" style={{ color: '#000' }}>Мужчина ♂️</option></select>
          <button onClick={handleSaveProfile} disabled={saving} style={goldBtn}>{saving ? '⏳ Сохраняем...' : '💾 Запечатать Свиток Данных'}</button>
          <button
            type="button"
            onClick={handleDeleteProfile}
            disabled={saving}
            style={{
              width: '100%',
              padding: '10px',
              marginTop: '4px',
              borderRadius: '12px',
              border: '1px solid rgba(248, 113, 113, 0.45)',
              background: 'rgba(248, 113, 113, 0.12)',
              color: '#fca5a5',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            🗑️ Удалить мои данные с сервера
          </button>

        </section>
      )}

      {tab === 'family' && (
        <section style={{ ...glass, display: 'flex', flexDirection: 'column', gap: '10px', position: 'relative', zIndex: 20 }}>
          <input type="text" placeholder="Имя близкого" value={newFam.name} onChange={(e) => setNewFam({ ...newFam, name: e.target.value })} style={field} />
          <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <input type="date" value={newFam.date} onChange={(e) => setNewFam({ ...newFam, date: e.target.value })} style={field} />
            <input type="time" value={newFam.time} onChange={(e) => setNewFam({ ...newFam, time: e.target.value })} style={field} />
          </section>
          <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <CityAutocompleteInput
              value={newFam.city}
              placeholder="Город рождения"
              onChange={(val) => setNewFam({ ...newFam, city: val })}
              onSelectCity={({ city, lat, lon }) => setNewFam({ ...newFam, city, lat, lon })}
            />
            <select value={newFam.gender} onChange={(e) => setNewFam({ ...newFam, gender: e.target.value })} style={field}>
              <option value="woman" style={{ color: '#000' }}>Женщина ♀️</option>
              <option value="man" style={{ color: '#000' }}>Мужчина ♂️</option>
            </select>
          </section>
          <button onClick={() => { if (!newFam.name || !newFam.date) return notify('⚠️ Укажите имя и дату'); const upd = [...circle, newFam]; setCircle(upd); saveCircleList(upd); setNewFam({ name: '', gender: 'woman', date: '', time: '12:00', city: '' }); notify('✨ Добавлено в Круг Звёзд!'); }} style={goldBtn}>➕ Добавить в Круг Близких</button>
          {circle.map((p, idx) => <p key={idx} style={{ display: 'flex', justifyContent: 'space-between', margin: 0, padding: '8px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', fontSize: '12.5px' }}><span>💞 {p.name} ({p.date} • {p.time || '12:00'})</span><button onClick={() => { const upd = circle.filter((_, i) => i !== idx); setCircle(upd); saveCircleList(upd); }} style={{ background: 'none', border: 'none', color: '#fca5a5', cursor: 'pointer' }}>✕</button></p>)}
         </section>
      
      )}

      {tab === 'shop' && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {SHOP_ITEMS.map(([id, title, price]) => <button key={id} onClick={() => buyWithStars(id)} style={{ ...glass, display: 'flex', justifyContent: 'space-between', color: '#fff', cursor: 'pointer' }}><span>{title}</span><strong style={{ color: '#fef08a' }}>{price}</strong></button>)}
        </section>
      )}

      {tab === 'sanctum' && (
        <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          {SANCTUM_TOOLS.map((item) => (
            <button key={item.id} onClick={() => { if (!isSanctumUnlocked) return notify(`🔒 Осталось ${daysLeft} дн.`); if (item.id === 'saros') setTab('saros'); else if (item.id === 'sigil') window.location.href = '/artifact-workshop'; else notify('✨ Ритуал активирован!'); }} style={{ ...glass, textAlign: 'left', color: '#fff', cursor: 'pointer' }}>
              <p style={{ margin: 0, fontSize: '15px' }}>{item.icon} {isSanctumUnlocked ? '✨' : '🔒'}</p>
              <strong style={{ color: '#facc15', fontSize: '12px', display: 'block', marginTop: '4px' }}>{item.title}</strong>
              <span style={{ color: '#94a3b8', fontSize: '10.5px' }}>{item.desc}</span>
            </button>
          ))}
        </section>
      )}

      {tab === 'saros' && (
        <section style={{ ...glass, display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <strong style={{ color: '#fef08a', fontSize: '15px' }}>🌀 Колесо Сароса (18.6 лет)</strong>
          {getSarosCycles().map((c) => <p key={c.age} style={{ margin: 0, padding: '9px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', fontSize: '12px' }}><strong style={{ color: '#facc15' }}>{c.age} • {c.dateStr}</strong><br />{c.title}</p>)}
        </section>
      )}
    </div>
  );
}
