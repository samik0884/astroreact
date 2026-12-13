import React, { useState } from 'react';
import { API_BASE } from '../config/api';

const SIGN_TILES = [
  { id: 'taro', title: 'Таро', sub: 'Расклады Старших и Младших Арканов', icon: '🃏' },
  { id: 'runes', title: 'Руны', sub: 'Скандинавский Старший Футарк', icon: 'ᚱ' },
  { id: 'iching', title: 'Ицзин', sub: '6 бросков монет Книги Перемен', icon: '☯️' },
  { id: 'ramli', title: 'Рамли', sub: 'Арабская геомантия песка', icon: '⏳' },
  { id: 'dream', title: 'Сонник', sub: 'Юнгианский толкователь снов', icon: '🌙' },
];

export default function SignScreen({ onBack }) {
  const [activeTab, setActiveTab] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const saved = JSON.parse(localStorage.getItem('user_birth_data') || '{}');
  const gender = saved.gender || 'female';

  const [taroMode, setTaroMode] = useState('single');
  const [runeMode, setRuneMode] = useState('single');
  const [spreadType, setSpreadType] = useState('daily');
  const [dreamText, setDreamText] = useState('');

  const openTile = (id) => {
    setActiveTab(activeTab === id ? null : id);
    setResult(null);
    setError('');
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
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setError(e.message || 'Оракул временно недоступен');
    } finally {
      setLoading(false);
    }
  };

  const castIching = () => {
    const casts = Array.from({ length: 6 }, () => Math.floor(Math.random() * 4) + 6);
    postOracle('/api/v1/iching/draw', { casts, spread_type: spreadType, gender });
  };

  const castRamli = () => {
    const clicks = Array.from({ length: 16 }, () => Math.floor(Math.random() * 2) + 1);
    postOracle('/api/v1/ramli/draw', { clicks, spread_type: spreadType, gender });
  };

  const glass = {
    background: 'rgba(18, 22, 38, 0.44)',
    backdropFilter: 'blur(6px)',
    WebkitBackdropFilter: 'blur(6px)',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    borderRadius: '16px',
    padding: '14px',
  };

  const goldBtn = {
    width: '100%',
    padding: '12px',
    borderRadius: '12px',
    border: '1px solid rgba(250, 204, 21, 0.5)',
    background: 'linear-gradient(135deg, rgba(168,85,247,0.45), rgba(234,179,8,0.3))',
    color: '#fef08a',
    fontWeight: 600,
    fontSize: '14px',
    cursor: 'pointer',
  };
  const chip = (active) => ({
    padding: '8px 10px',
    borderRadius: '10px',
    border: active ? '1px solid #facc15' : '1px solid rgba(255,255,255,0.16)',
    background: active ? 'rgba(250,204,21,0.16)' : 'rgba(255,255,255,0.05)',
    color: active ? '#fef08a' : '#e2e8f0',
    fontSize: '12px',
    cursor: 'pointer',
  });

  return (
    <div style={{ padding: '16px', color: '#fff', paddingBottom: '90px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
        {onBack && (
          <button onClick={onBack} style={{ ...glass, padding: '8px 14px', borderRadius: '99px', color: '#fef08a', fontSize: '13px', cursor: 'pointer' }}>
            ← Назад
          </button>
        )}
        <div style={{ fontSize: '19px', fontWeight: 700, color: '#facc15' }}>🔮 Получить знак</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
        {SIGN_TILES.map((t, idx) => {
          const isOpen = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => openTile(t.id)}
              style={{
                ...glass,
                gridColumn: idx === 0 ? '1 / -1' : 'auto',
                textAlign: 'left',
                cursor: 'pointer',
                border: isOpen ? '1px solid rgba(250,204,21,0.75)' : '1px solid rgba(255,255,255,0.15)',
                background: isOpen ? 'rgba(88, 28, 135, 0.38)' : 'rgba(18, 22, 38, 0.44)',
              }}
            >
              <div style={{ fontSize: '15px', fontWeight: 600, color: '#fef08a' }}>{t.icon} {t.title}</div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.72)', marginTop: '3px' }}>{t.sub}</div>
            </button>
          );
        })}
      </div>

      {activeTab && (
        <div style={{ ...glass }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '10px' }}>
            <button onClick={() => setActiveTab(null)} style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '12px', cursor: 'pointer' }}>
              ✕ Свернуть свиток
            </button>
          </div>

          {activeTab === 'taro' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginBottom: '12px' }}>
                {[['single', '1 карта'], ['pair', '2 карты'], ['triplet', '3 карты']].map(([val, lbl]) => (
                  <button key={val} onClick={() => setTaroMode(val)} style={chip(taroMode === val)}>{lbl}</button>
                ))}
              </div>
              <button onClick={() => postOracle('/api/v1/taro/draw', { mode: taroMode, gender })} disabled={loading} style={goldBtn}>
                {loading ? 'Тасую колоду...' : 'Вытянуть Арканы'}
              </button>
            </>
          )}

          {activeTab === 'runes' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginBottom: '12px' }}>
                {[['single', '1 руна'], ['triplet', '3 руны'], ['love', 'Любовь']].map(([val, lbl]) => (
                  <button key={val} onClick={() => setRuneMode(val)} style={chip(runeMode === val)}>{lbl}</button>
                ))}
              </div>
              <button onClick={() => postOracle('/api/v1/runes/draw', { mode: runeMode, gender })} disabled={loading} style={goldBtn}>
                {loading ? 'Бросаю руны...' : 'Открыть рунический знак'}
              </button>
            </>
          )}

          {(activeTab === 'iching' || activeTab === 'ramli') && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginBottom: '12px' }}>
                {[['daily', 'На день'], ['business', 'Дела'], ['love', 'Чувства']].map(([val, lbl]) => (
                  <button key={val} onClick={() => setSpreadType(val)} style={chip(spreadType === val)}>{lbl}</button>
                ))}
              </div>
              <button onClick={activeTab === 'iching' ? castIching : castRamli} disabled={loading} style={goldBtn}>
                {loading ? 'Считываю узор...' : activeTab === 'iching' ? 'Бросить 6 монет Ицзин' : 'Бросить точки Рамли'}
              </button>
            </>
          )}

          {activeTab === 'dream' && (
            <>
              <textarea
                rows={3}
                placeholder="Опишите образы и сюжет вашего сна..."
                value={dreamText}
                onChange={(e) => setDreamText(e.target.value)}
                style={{ width: '100%', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.16)', borderRadius: '10px', padding: '10px', color: '#fff', fontSize: '13px', marginBottom: '10px', boxSizing: 'border-box' }}
              />
              <button onClick={() => dreamText.trim() && postOracle('/api/v1/interpret-dream', { text: dreamText })} disabled={loading} style={goldBtn}>
                {loading ? 'Погружаюсь в символы...' : 'Истолковать сон'}
              </button>
            </>
          )}

          {error && <div style={{ color: '#fecaca', fontSize: '13px', marginTop: '10px' }}>{error}</div>}

          {result && (
            <div style={{ marginTop: '14px', fontSize: '14px', lineHeight: 1.55 }}>
              {Array.isArray(result.cards) && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                  {result.cards.map((c, i) => (
                    <span key={i} style={{ padding: '6px 10px', borderRadius: '10px', background: 'rgba(250,204,21,0.14)', border: '1px solid rgba(250,204,21,0.4)', color: '#fef08a', fontSize: '13px' }}>
                      {typeof c === 'string' ? c : c.name || c.title} {c.reversed ? '(пер.)' : ''}
                    </span>
                  ))}
                </div>
              )}
              {result.html ? (
                <div dangerouslySetInnerHTML={{ __html: result.html }} />
              ) : (
                <div style={{ whiteSpace: 'pre-wrap' }}>{result.interpretation || result.text || JSON.stringify(result, null, 2)}</div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
