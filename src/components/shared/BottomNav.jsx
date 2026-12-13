import { Link, useLocation } from 'react-router-dom';

const navItems = [
  { path: '/classic', label: 'Мой День', icon: '✨' },
  { path: '/my-day', label: 'На каждый день', icon: '☀️' },
  { path: '/destiny', label: 'Астропроцессор', icon: '🪐' },
  { path: '/sign', label: 'Оракул', icon: '🔮' },
  { path: '/profile', label: 'Профиль', icon: '👤' },
];

export default function BottomNav() {
  const location = useLocation();

  return (
    <nav style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 100,
      display: 'grid',
      gridTemplateColumns: 'repeat(5, 1fr)',
      background: 'rgba(13, 10, 24, 0.9)',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      borderTop: '1px solid rgba(226, 194, 117, 0.25)',
      padding: '6px 4px 10px',
    }}>
      {navItems.map((item) => {
        const active = location.pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            style={{
              textDecoration: 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '3px',
              padding: '5px 2px',
              borderRadius: '12px',
              background: active ? 'rgba(250, 204, 21, 0.14)' : 'transparent',
              border: active ? '1px solid rgba(250, 204, 21, 0.45)' : '1px solid transparent',
              color: active ? '#facc15' : '#94a3b8',
            }}
          >
            <span style={{ fontSize: '18px', lineHeight: 1 }}>{item.icon}</span>
            <span style={{ fontSize: '10px', fontWeight: active ? 600 : 400, textAlign: 'center', lineHeight: 1.1 }}>
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
