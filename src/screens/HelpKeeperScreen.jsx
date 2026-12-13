import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import './HelpKeeperScreen.css';

const cards = [
  {
    id: 'today',
    className: 'wide-top',
    title: '🌅 Что меня ждёт сегодня',
    desc: 'Личный прогноз, лунный день, биоритмы и совет суток',
    action: 'Открыть →',
    path: '/my-day',
  },
  {
    id: 'destiny',
    className: 'tall-left',
    title: '🧭 Посмотреть Судьбу',
    desc: 'Натальная карта, Матрица Судьбы, Ба Цзы, Финансовый код и Соляр',
    action: 'Изучить →',
    path: '/destiny',
  },
  {
    id: 'love',
    className: 'right-top',
    title: '❤️ Отношения',
    desc: 'Синастрия, чувства и детский гороскоп',
    action: 'Проверить →',
    path: '/relationships',
  },
  {
    id: 'sign',
    className: 'right-bottom',
    title: '🔮 Получить знак',
    desc: 'Таро, Руны, Ицзин, Рамли, Шар и Сонник',
    action: 'Спросить →',
    path: '/sign',
  },
  {
    id: 'talisman',
    className: 'accent-bottom',
    title: '🛡️ Создать Талисман',
    desc: 'Мастерская: Сигила на обои 1080×1920, Денежный код, Рунический оберег, Камень и Свечи',
    action: 'Создать артефакт →',
    path: '/artifact-workshop',
  },
];

const glassStyle = {
  background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.07) 0%, rgba(255, 255, 255, 0.015) 100%)',
  backdropFilter: 'blur(5px)',
  WebkitBackdropFilter: 'blur(5px)',
  borderTop: '1px solid rgba(255, 255, 255, 0.55)',
  borderLeft: '1px solid rgba(255, 255, 255, 0.4)',
  borderRight: '1px solid rgba(255, 255, 255, 0.12)',
  borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
  boxShadow: '0 18px 36px -8px rgba(0, 0, 0, 0.65), inset 0 1px 1px rgba(255, 255, 255, 0.45)',
};

const accentGlassStyle = {
  ...glassStyle,
  background: 'linear-gradient(135deg, rgba(255, 224, 102, 0.12) 0%, rgba(168, 85, 247, 0.05) 100%)',
  borderTop: '1px solid rgba(255, 235, 150, 0.8)',
  borderLeft: '1px solid rgba(255, 235, 150, 0.55)',
  boxShadow: '0 20px 40px -8px rgba(226, 194, 117, 0.22), inset 0 1px 2px rgba(255, 255, 255, 0.55)',
};

export default function HelpKeeperScreen({ onOpenClassic }) {
  const navigate = useNavigate();

  return (
    <div className="help-keeper-container">
      <div className="help-keeper-header">
        <h1 className="help-keeper-title">Помощь Хранителя Книги Теней</h1>
      </div>

      <div className="bento-grid">
        {cards.map((card, index) => (
          <motion.div
            key={card.id}
            className={`bento-card ${card.className}`}
            style={card.id === 'talisman' ? accentGlassStyle : glassStyle}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.07 }}
            whileHover={{ scale: 1.015, y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate(card.path)}
          >
            <div>
              <h3>{card.title}</h3>
              <p>{card.desc}</p>
            </div>
            <span className="bento-action">{card.action}</span>
          </motion.div>
        ))}
      </div>

      <motion.button
        className="open-full-book-btn"
        style={accentGlassStyle}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => {
          if (onOpenClassic) onOpenClassic();
          else navigate('/my-day');
        }}
      >
        📖 Раскрыть Книгу Теней
      </motion.button>
    </div>
  );
}
