import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const TOOLS = [
  { id: 'sigil', icon: '✨', title: 'Сигила Дня (1080×1920)', desc: 'Личная сакральная печать и обои на экран телефона' },
  { id: 'money', icon: '🪙', title: 'Денежный Код', desc: 'Персональная числовая печать достатка по дате рождения' },
  { id: 'amulet', icon: '🛡️', title: 'Рунический Оберег', desc: 'Защитный став для себя, дома, авто или питомца' },
  { id: 'stone', icon: '💎', title: 'Камень-Хранитель', desc: 'Подбор минерала по натальной карте и запросу' },
  { id: 'ritual', icon: '🕯️', title: 'Алхимия Свечи и Чая', desc: 'Домашний ритуал и травяной сбор под лунный день' },
];

export default function ArtifactWorkshopScreen() {
  const navigate = useNavigate();
  const [activeTool, setActiveTool] = useState(null);
  const [intentText, setIntentText] = useState('Удача и защита');
  const canvasRef = useRef(null);

  useEffect(() => {
    if (activeTool !== 'sigil' || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = '#0b0714';
    ctx.fillRect(0, 0, w, h);

    const grad = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, 140);
    grad.addColorStop(0, 'rgba(226, 194, 117, 0.25)');
    grad.addColorStop(1, 'rgba(11, 7, 20, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#e2c275';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 95, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    const seed = intentText.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) || 42;
    for (let i = 0; i < 7; i++) {
      const angle = ((seed * (i + 1)) % 360) * (Math.PI / 180);
      const r = 40 + ((seed * (i + 3)) % 50);
      const x = w / 2 + Math.cos(angle) * r;
      const y = h / 2 + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  }, [activeTool, intentText]);

  return (
    <div style={{ minHeight: '100vh', padding: '56px 16px 32px', background: 'radial-gradient(circle at 50% 0%, #24173d 0%, #0b0714 75%)', color: '#f3e8ff' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
        <button
          onClick={() => navigate('/')}
          style={{ background: 'rgba(226, 194, 117, 0.12)', border: '1px solid rgba(226, 194, 117, 0.4)', color: '#e2c275', padding: '6px 14px', borderRadius: '14px', cursor: 'pointer' }}
        >
          ← Назад
        </button>
        <h2 style={{ margin: 0, fontSize: '18px', color: '#ffe066' }}>🛡️ Мастерская Артефактов</h2>
        <div style={{ width: '64px' }} />
      </div>

      {!activeTool ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {TOOLS.map((tool, idx) => (
            <motion.div
              key={tool.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTool(tool.id)}
              style={{
                background: 'rgba(26, 19, 41, 0.7)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(226, 194, 117, 0.35)',
                borderRadius: '16px',
                padding: '16px',
                cursor: 'pointer',
              }}
            >
              <div style={{ fontSize: '16px', fontWeight: 600, color: '#ffe066', marginBottom: '4px' }}>
                {tool.icon} {tool.title}
              </div>
              <div style={{ fontSize: '13px', color: '#cbd5e1' }}>{tool.desc}</div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div style={{ background: 'rgba(26, 19, 41, 0.8)', border: '1px solid rgba(226, 194, 117, 0.45)', borderRadius: '18px', padding: '18px' }}>
          <button
            onClick={() => setActiveTool(null)}
            style={{ background: 'transparent', border: 'none', color: '#e2c275', cursor: 'pointer', marginBottom: '12px', padding: 0 }}
          >
            ← Ко всем артефактам
          </button>

          {activeTool === 'sigil' ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
              <h3 style={{ margin: 0, color: '#ffe066' }}>✨ Генератор Сигилы Дня</h3>
              <input
                type="text"
                value={intentText}
                onChange={(e) => setIntentText(e.target.value)}
                placeholder="Введите ваше намерение..."
                style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', border: '1px solid rgba(226, 194, 117, 0.4)', background: '#120d1d', color: '#fff' }}
              />
              <canvas ref={canvasRef} width={260} height={260} style={{ borderRadius: '16px', border: '1px solid rgba(226, 194, 117, 0.4)' }} />
            </div>
          ) : (
            <div>
              <h3 style={{ marginTop: 0, color: '#ffe066' }}>
                {TOOLS.find((t) => t.id === activeTool)?.icon} {TOOLS.find((t) => t.id === activeTool)?.title}
              </h3>
              <p style={{ color: '#cbd5e1', fontSize: '14px' }}>
                Инструмент готов к подключению формул из <code>sanctum_tools.js</code>.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
