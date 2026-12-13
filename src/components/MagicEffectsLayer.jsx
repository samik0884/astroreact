import { useEffect, useRef, useState } from 'react';

export function isMagicFxEnabled() {
  return localStorage.getItem('grimoire_fx_enabled') !== 'false';
}

export function setMagicFxEnabled(val) {
  localStorage.setItem('grimoire_fx_enabled', val ? 'true' : 'false');
  document.body.classList.toggle('no-magic-fx', !val);
  window.dispatchEvent(new Event('grimoire_fx_toggle'));
}

export default function MagicEffectsLayer() {
  const canvasRef = useRef(null);
  const [enabled, setEnabled] = useState(isMagicFxEnabled);

  useEffect(() => {
    document.body.classList.toggle('no-magic-fx', !enabled);
    const onToggle = () => setEnabled(isMagicFxEnabled());
    window.addEventListener('grimoire_fx_toggle', onToggle);
    return () => window.removeEventListener('grimoire_fx_toggle', onToggle);
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let W = (canvas.width = window.innerWidth);
    let H = (canvas.height = window.innerHeight);
    const onResize = () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const meteors = [];
    const ripples = [];
    const mists = [];
    const sparks = [];

    const spawnMeteor = () => {
      meteors.push({
        x: Math.random() * W * 0.85,
        y: Math.random() * H * 0.35,
        vx: 5 + Math.random() * 4,
        vy: 3 + Math.random() * 2.5,
        len: 70 + Math.random() * 50,
        alpha: 1,
      });
    };

    const meteorTimer = setInterval(() => {
      if (document.visibilityState === 'visible') spawnMeteor();
    }, 4500);

    const onPointerDown = (e) => {
      const x = e.clientX;
      const y = e.clientY;
      const isBottomNav = y >= H - 86;

      if (isBottomNav) {
        for (let i = 0; i < 4; i++) {
          mists.push({
            x: x + (Math.random() - 0.5) * 24,
            y: y - 6,
            vx: (Math.random() - 0.5) * 0.8,
            vy: -0.7 - Math.random() * 0.9,
            r: 16 + Math.random() * 14,
            alpha: 0.42,
          });
        }
        for (let i = 0; i < 12; i++) {
          sparks.push({
            x: x + (Math.random() - 0.5) * 28,
            y: y - 4,
            vx: (Math.random() - 0.5) * 1.6,
            vy: -1.4 - Math.random() * 2.2,
            size: 1.5 + Math.random() * 2,
            alpha: 1,
          });
        }
      } else {
        ripples.push({ x, y, r: 6, maxR: 54, alpha: 0.75 });
      }
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    let rafId;
    const render = () => {
      ctx.clearRect(0, 0, W, H);

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx;
        m.y += m.vy;
        m.alpha -= 0.018;
        if (m.alpha <= 0) {
          meteors.splice(i, 1);
          continue;
        }
        const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 12, m.y - m.vy * 12);
        grad.addColorStop(0, `rgba(255, 240, 170, ${m.alpha})`);
        grad.addColorStop(1, 'rgba(255, 240, 170, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * 12, m.y - m.vy * 12);
        ctx.stroke();
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 2.2;
        rp.alpha -= 0.028;
        if (rp.alpha <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        const g = ctx.createRadialGradient(rp.x, rp.y, rp.r * 0.2, rp.x, rp.y, rp.r);
        g.addColorStop(0, `rgba(255, 224, 102, ${rp.alpha * 0.25})`);
        g.addColorStop(0.75, `rgba(255, 224, 102, ${rp.alpha * 0.55})`);
        g.addColorStop(1, 'rgba(255, 224, 102, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `rgba(254, 240, 138, ${rp.alpha})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (let i = mists.length - 1; i >= 0; i--) {
        const ms = mists[i];
        ms.x += ms.vx;
        ms.y += ms.vy;
        ms.r += 0.45;
        ms.alpha -= 0.011;
        if (ms.alpha <= 0) {
          mists.splice(i, 1);
          continue;
        }
        const mg = ctx.createRadialGradient(ms.x, ms.y, 2, ms.x, ms.y, ms.r);
        mg.addColorStop(0, `rgba(216, 180, 254, ${ms.alpha})`);
        mg.addColorStop(0.6, `rgba(255, 224, 102, ${ms.alpha * 0.45})`);
        mg.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(ms.x, ms.y, ms.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy *= 0.98;
        sp.alpha -= 0.022;
        if (sp.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(255, 232, 130, ${sp.alpha})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      clearInterval(meteorTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 9999,
      }}
    />
  );
}
