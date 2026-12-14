import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import './App.css';
import { API_BASE } from './config/api';
import useTelegramWebApp from './hooks/useTelegramWebApp';
import MagicBackdrop from './components/MagicBackdrop';
import MagicEffectsLayer from './components/MagicEffectsLayer';
import CoverScreen from './components/CoverScreen';

import HelpKeeperScreen from './screens/HelpKeeperScreen';
import ClassicDashboardScreen from './screens/ClassicDashboardScreen';
import MyDayScreen from './screens/MyDayScreen';
import DestinyScreen from './screens/DestinyScreen';
import RelationshipsScreen from './screens/RelationshipsScreen';
import SignScreen from './screens/SignScreen';
import ArtifactWorkshopScreen from './screens/ArtifactWorkshopScreen';
import ProfileScreen from './screens/ProfileScreen';
import BottomNav from './components/shared/BottomNav';
import KeeperToolsScreen from './screens/KeeperToolsScreen';


const CLASSIC_PATHS = ['/classic', '/my-day', '/destiny', '/sign', '/profile', '/relationships', '/artifact-workshop'];

function App() {
  useTelegramWebApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [showCover, setShowCover] = useState(true);
  const [classicMode, setClassicMode] = useState(() => sessionStorage.getItem('app_mode') === 'classic');
  const [adFree, setAdFree] = useState(false);
  const [crystals, setCrystals] = useState(0);
  const [lunarDay, setLunarDay] = useState('4');

  const syncHeaderStatus = () => {
    const today = new Date().toISOString().split('T')[0];
    fetch(`${API_BASE}/api/v1/moon-calendar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: today }),
    })
      .then((r) => r.json())
      .then((res) => {
        const m = String(res?.data || '').match(/(\d+)-й лунный день/i);
        if (m) setLunarDay(m[1]);
      })
      .catch(() => {});

    const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
    const guestId = Number(localStorage.getItem('grimoire_guest_id') || 0);
    const uid = tgUser?.id || guestId;
    if (uid) {
      fetch(`${API_BASE}/api/v1/user/get-balance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: uid, username: tgUser?.username || '', first_name: tgUser?.first_name || '' }),
      })
        .then((r) => r.json())
        .then((d) => {
          if (d?.status === 'ok') {
            setCrystals(d.crystals || 0);
            setAdFree(Boolean(d.ad_free));
          }
        })
        .catch(() => {});
    }
  };

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (tg) {
      try {
        tg.ready();
        tg.expand();
      } catch (e) {}
    }
    syncHeaderStatus();
  }, [classicMode, location.pathname]);

  const isKeeperRoute = location.pathname === '/' || location.pathname.startsWith('/help-keeper') || location.pathname.startsWith('/keeper-');
  const activeClassic = !isKeeperRoute && (classicMode || CLASSIC_PATHS.includes(location.pathname));

  const toggleMode = (toClassic) => {
    setClassicMode(toClassic);
    sessionStorage.setItem('app_mode', toClassic ? 'classic' : 'keeper');
    navigate(toClassic ? '/classic' : '/');
  };
  const topPill = {
    background: 'rgba(18, 22, 38, 0.78)',
    backdropFilter: 'blur(6px)',
    border: '1px solid rgba(226, 194, 117, 0.35)',
    borderRadius: '99px',
    padding: '5px 11px',
    fontSize: '12px',
    color: '#fef08a',
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
  };

  return (
    <section className="app" style={{ position: 'relative', minHeight: '100vh' }}>
      <MagicBackdrop />
      <MagicEffectsLayer />

      <AnimatePresence>
        {showCover && <CoverScreen onOpen={() => setShowCover(false)} />}
      </AnimatePresence>

      <section style={{
        position: 'sticky',
        top: 0,
        zIndex: 45,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '10px 12px', gap: '6px',
        background: 'rgba(9, 7, 16, 0.88)', backdropFilter: 'blur(8px)',
        borderBottom: '1px solid rgba(226, 194, 117, 0.25)'
      }}>
        <button onClick={() => navigate(activeClassic ? '/my-day' : '/keeper-day')} style={{ ...topPill, cursor: 'pointer' }}>🌒 {lunarDay} л.д.</button>
        <button onClick={() => navigate('/profile')} style={{ ...topPill, cursor: 'pointer' }}>💎 {crystals}</button>
        <button onClick={() => navigate('/profile')} style={{ ...topPill, cursor: 'pointer' }}>
          {adFree ? '✨ Без рекл.' : '📢 Реклама'}
        </button>
        <button
          onClick={() => toggleMode(!activeClassic)}
          style={{ ...topPill, borderColor: '#a78bfa', color: '#e9d5ff', cursor: 'pointer' }}
        >
          {activeClassic ? '🔮 Хранитель' : '📖 Книга'}
        </button>
      </section>

      <section className="app-content" style={{ position: 'relative', zIndex: 1 }}>
        <Routes>
          <Route path="/" element={<HelpKeeperScreen onOpenClassic={() => toggleMode(true)} />} />
          <Route path="/help-keeper" element={<HelpKeeperScreen onOpenClassic={() => toggleMode(true)} />} />
          <Route path="/classic" element={<ClassicDashboardScreen />} />
          <Route path="/my-day" element={<MyDayScreen isClassic={activeClassic} />} />
          <Route path="/destiny" element={<DestinyScreen isClassic={activeClassic} />} />
          <Route path="/relationships" element={<RelationshipsScreen onBack={() => navigate(activeClassic ? '/destiny' : '/')} />} />
          <Route path="/sign" element={<SignScreen isClassic={activeClassic} />} />
          <Route path="/artifact-workshop" element={<ArtifactWorkshopScreen onBack={() => navigate(activeClassic ? '/sign' : '/')} />} />
          <Route path="/profile" element={<ProfileScreen onBack={() => navigate(activeClassic ? '/classic' : '/')} />} />
          <Route path="/keeper-day" element={<KeeperToolsScreen tool="day" onOpenClassic={() => toggleMode(true)} />} />
	     <Route path="/keeper-destiny" element={<KeeperToolsScreen tool="destiny" onOpenClassic={() => toggleMode(true)} />} />
	     <Route path="/keeper-love" element={<KeeperToolsScreen tool="love" onOpenClassic={() => toggleMode(true)} />} />
	     <Route path="/keeper-sign" element={<KeeperToolsScreen tool="sign" onOpenClassic={() => toggleMode(true)} />} />
	     <Route path="/keeper-talisman" element={<KeeperToolsScreen tool="talisman" onOpenClassic={() => toggleMode(true)} />} />

        </Routes>

        {activeClassic && <BottomNav />}
      </section>
    </section>
  );
}

export default App;
