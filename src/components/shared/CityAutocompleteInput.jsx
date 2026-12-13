import { useState, useEffect, useRef } from 'react';
import { API_BASE } from '../../config/api';

export default function CityAutocompleteInput({
  value = '',
  placeholder = 'Город рождения (начните вводить)',
  onChange,
  onSelectCity,
  style = {},
}) {
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const userTypedRef = useRef(false);

  useEffect(() => {
    if (!userTypedRef.current) return;
    const q = (value || '').trim();
    if (q.length < 2) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    // ... остальной код таймера fetch без изменений

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/api/v1/cities/search?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setSuggestions(data);
          setOpen(true);
        } else {
          setSuggestions([]);
          setOpen(false);
        }
      } catch (e) {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [value]);

  const handlePick = (item) => {
    userTypedRef.current = false;
    setOpen(false);
    setSuggestions([]);
    if (onChange) onChange(item.label);
    if (onSelectCity) {
      onSelectCity({
        city: item.label,
        lat: Number(item.lat),
        lon: Number(item.lon),
      });
    }
  };

  return (
    <section style={{ position: 'relative', width: '100%' }}>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onFocus={() => suggestions.length > 0 && setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 180)}
        onChange={(e) => {
          userTypedRef.current = true;
          if (onChange) onChange(e.target.value);
        }}
        style={{
          width: '100%',
          background: 'rgba(13, 10, 22, 0.72)',
          border: '1px solid rgba(226, 194, 117, 0.35)',
          borderRadius: '10px',
          padding: '9px 11px',
          color: '#fff',
          fontSize: '13px',
          boxSizing: 'border-box',
          ...style,
        }}
      />
      {loading && (
        <span style={{ position: 'absolute', right: '10px', top: '9px', fontSize: '11px', color: '#ffe066' }}>
          ✨
        </span>
      )}
      {open && suggestions.length > 0 && (
        <section
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            zIndex: 60,
            marginTop: '4px',
            background: 'rgba(14, 11, 26, 0.96)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 224, 102, 0.5)',
            borderRadius: '12px',
            overflow: 'hidden',
            boxShadow: '0 14px 30px rgba(0, 0, 0, 0.85)',
          }}
        >
          {suggestions.map((item, idx) => (
            <button
              key={idx}
              type="button"
              onMouseDown={() => handlePick(item)}
              style={{
                width: '100%',
                textAlign: 'left',
                padding: '9px 12px',
                background: 'transparent',
                border: 'none',
                borderBottom: idx < suggestions.length - 1 ? '1px solid rgba(255,255,255,0.08)' : 'none',
                color: '#fef08a',
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              📍 {item.label}
            </button>
          ))}
        </section>
      )}
    </section>
  );
}
