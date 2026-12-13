import { useState, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import './App.css';
import useTelegramWebApp from './hooks/useTelegramWebApp';
import MagicBackdrop from './components/MagicBackdrop';
import CoverScreen from './components/CoverScreen';

import HelpKeeperScreen from './screens/HelpKeeperScreen';
import MyDayScreen from './screens/MyDayScreen';
import DestinyScreen from './screens/DestinyScreen';
import RelationshipsScreen from './screens/RelationshipsScreen';
import SignScreen from './screens/SignScreen';
import ArtifactWorkshopScreen from './screens/ArtifactWorkshopScreen';
import ProfileScreen from './screens/ProfileScreen';
import BottomNav from './components/shared/BottomNav';

function App() {
  const telegram = useTelegramWebApp();
  const location = useLocation();
  const [showCover, setShowCover] = useState(true);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (tg) {
      try {
        tg.ready();
        tg.expand();
      } catch (e) {
        console.error('Telegram WebApp init error:', e);
      }
    }
  }, []);

  const isWebBrowser = !window.Telegram?.WebApp?.initData;
  const isFullMode = location.pathname !== '/' && location.pathname !== '/help-keeper';

  return (
    <div className="app" style={{ position: 'relative', minHeight: '100vh' }}>
      <MagicBackdrop />

      {isWebBrowser && (
        <div className="tg-bridge-banner" style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50 }}>
          <a href="https://t.me" target="_blank" rel="noopener noreferrer">
            📱 Открыть в Telegram — получить доступ ко всем функциям
          </a>
        </div>
      )}

      <AnimatePresence>
        {showCover && <CoverScreen onOpen={() => setShowCover(false)} />}
      </AnimatePresence>

      <div className="app-content" style={{ position: 'relative', zIndex: 1 }}>
        <Routes>
          <Route path="/" element={<HelpKeeperScreen />} />
          <Route path="/help-keeper" element={<HelpKeeperScreen />} />
          <Route path="/my-day" element={<MyDayScreen />} />
          <Route path="/destiny" element={<DestinyScreen />} />
          <Route path="/relationships" element={<RelationshipsScreen />} />
          <Route path="/sign" element={<SignScreen />} />
          <Route path="/artifact-workshop" element={<ArtifactWorkshopScreen />} />
          <Route path="/profile" element={<ProfileScreen />} />
        </Routes>

        {isFullMode && (
          <BottomNav user={telegram?.initDataUnsafe?.user?.id} />
        )}
      </div>
    </div>
  );
}

export default App;
