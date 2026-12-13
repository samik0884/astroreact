import { useState, useEffect } from 'react';
import { getCircleList, syncCircleFromTelegramCloud } from '../../utils/circleStorage';

export default function PersonPresetSelector({ label = '✨ Подставить данные:', onSelect }) {
  const [selected, setSelected] = useState('');

  const myProfile = JSON.parse(localStorage.getItem('user_birth_data') || 'null');
  const [circle, setCircle] = useState(() => getCircleList());

  useEffect(() => {
    const refresh = () => setCircle(getCircleList());
    syncCircleFromTelegramCloud(refresh);
    window.addEventListener('grimoire_circle_updated', refresh);
    return () => window.removeEventListener('grimoire_circle_updated', refresh);
  }, []);
                         

  const handleChange = (val) => {
    setSelected(val);
    if (val === 'me' && myProfile) {
      onSelect({
        name: myProfile.name || 'Мой профиль',
        date: myProfile.date || '',
        time: myProfile.time || '12:00',
        city: myProfile.city || 'Москва',
        gender: myProfile.gender || 'woman',
        lat: myProfile.lat || 55.7558,
        lon: myProfile.lon || 37.6173,
      });
    } else if (val.startsWith('circle_')) {
      const idx = Number(val.replace('circle_', ''));
      const person = circle[idx];
      if (person) {
        onSelect({
          name: person.name || '',
          date: person.date || '',
          time: person.time || '12:00',
          city: person.city || 'Москва',
          gender: person.gender || 'woman',
          lat: person.lat || 55.7558,
          lon: person.lon || 37.6173,
        });
      }
    }
  };

  return (
    <section style={{ marginBottom: '10px' }}>
      <span style={{ display: 'block', fontSize: '12px', color: '#ffe066', fontWeight: 600, marginBottom: '5px' }}>
        {label}
      </span>
      <select
        value={selected}
        onChange={(e) => handleChange(e.target.value)}
        style={{
          width: '100%',
          padding: '10px 12px',
          borderRadius: '12px',
          background: 'rgba(13, 10, 22, 0.85)',
          border: '1px solid rgba(255, 224, 102, 0.55)',
          color: '#fef08a',
          fontSize: '13px',
          fontWeight: 600,
          outline: 'none',
          cursor: 'pointer',
        }}
      >
        <option value="" style={{ background: '#120d1d', color: '#fff' }}>
          ✍️ Ввести данные вручную
        </option>
        {myProfile?.date && (
          <option value="me" style={{ background: '#120d1d', color: '#ffe066' }}>
            👤 Мой профиль {myProfile.name ? `(${myProfile.name})` : ''}
          </option>
        )}
        {circle.map((p, idx) => (
          <option key={idx} value={`circle_${idx}`} style={{ background: '#120d1d', color: '#f9a8d4' }}>
            💞 {p.name} ({p.date})
          </option>
        ))}
      </select>
    </section>
  );
}
