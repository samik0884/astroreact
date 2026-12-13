import { Link, useLocation } from 'react-router-dom';
import './BottomNav.css';

const navItems = [
  { path: '/', label: 'Мой День', icon: '🌟' },
  { path: '/destiny', label: 'Путеводитель', icon: '🔮' },
  { path: '/relationships', label: 'Отношения', icon: '💞' },
  { path: '/sign', label: 'Знаки', icon: '✨' },
  { path: '/artifact-workshop', label: 'Мастерская', icon: '🔮' },
];

function BottomNav({ user }) {
  const location = useLocation();

  return (
    <nav className="bottom-nav">
      {navItems.map((item) => (
        <Link
          key={item.path}
          to={item.path}
          className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
        >
          <span className="nav-icon">{item.icon}</span>
          <span className="nav-label">{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}

export default BottomNav;