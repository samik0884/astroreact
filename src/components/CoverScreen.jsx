import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import API_BASE from '../config/api';
import '../utils/natal_graph';

const CONSENT_KEY = 'grimoire_terms_accepted_v1';

export default function CoverScreen({ onOpen }) {
    const [adviceOfDay, setAdviceOfDay] = useState('Считываю знамение...');
    const [modeName, setModeName] = useState('Натальная');
    const [agreed, setAgreed] = useState(() => localStorage.getItem(CONSENT_KEY) === '1');
    const [highlightConsent, setHighlightConsent] = useState(false);
    const svgContainerRef = useRef(null);

    useEffect(() => {
        window.showPlanetPopup = () => {};
        fetch(`${API_BASE}/api/v1/cover-advice`)
            .then(res => res.json())
            .then(result => {
                if (result?.status === 'success' && result.advice) {
                    setAdviceOfDay(result.advice.replace(/[«»]/g, ''));
                } else {
                    setAdviceOfDay('Слушайте шепот ветра, в нем скрыты ответы.');
                }
            })
            .catch(() => setAdviceOfDay('Слушайте шепот ветра, в нем скрыты ответы.'));

        const randomMode = Math.floor(Math.random() * 3) + 1;
        const modeNames = { 1: 'Натальная', 2: 'Транзит', 3: 'Синастрия' };
        setModeName(modeNames[randomMode]);

        const rYear = Math.floor(Math.random() * (2005 - 1975 + 1)) + 1975;
        const rMonth = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
        const rDay = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
        const natalDate = `${rYear}-${rMonth}-${rDay}`;
        const rHour = String(Math.floor(Math.random() * 24)).padStart(2, '0');
        const natalTime = `${rHour}:00`;

        let endpoint = `${API_BASE}/api/v1/natal`;
        let requestBody = { date: natalDate, time: natalTime, gender: 'woman', lat: 55.7558, lon: 37.6173 };

        if (randomMode === 2) {
            endpoint = `${API_BASE}/api/v1/transit`;
            const todayStr = new Date().toISOString().split('T')[0];
            requestBody = { natal_date: natalDate, natal_time: natalTime, transit_date: todayStr, gender: 'woman', lat: 55.7558, lon: 37.6173 };
        } else if (randomMode === 3) {
            endpoint = `${API_BASE}/api/v1/synastry`;
            const rYear2 = Math.floor(Math.random() * (2005 - 1975 + 1)) + 1975;
            const rMonth2 = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
            const rDay2 = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
            requestBody = {
                a_date: natalDate, a_time: natalTime, a_gender: 'woman', a_lat: 55.7558, a_lon: 37.6173,
                b_date: `${rYear2}-${rMonth2}-${rDay2}`, b_time: '12:00', b_gender: 'man', b_lat: 55.7558, b_lon: 37.6173
            };
        }

        fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody)
        })
            .then(res => res.json())
            .then(result => {
                const container = svgContainerRef.current;
                if (result?.status === 'success' && result.graph_data && container) {
                    const origGetById = document.getElementById;
                    document.getElementById = (id) =>
                        (id === 'natal-svg-container' || id === 'transit-svg-container' || id === 'synastry-svg-container')
                            ? container
                            : origGetById.call(document, id);
                    try {
                        container.innerHTML = '';
                        if (randomMode === 1 && window.renderNatalChart) window.renderNatalChart(result.graph_data);
                        else if (randomMode === 2 && window.renderTransitChart) window.renderTransitChart(result.graph_data, new Date().toISOString().split('T')[0]);
                        else if (randomMode === 3 && window.renderSynastryChart) window.renderSynastryChart(result.graph_data);
                    } finally {
                        document.getElementById = origGetById;
                    }
                }
            })
            .catch(err => console.error('Ошибка загрузки карты обложки:', err));
    }, []);

    const handleToggleConsent = (checked) => {
        setAgreed(checked);
        if (checked) {
            localStorage.setItem(CONSENT_KEY, '1');
            setHighlightConsent(false);
        } else {
            localStorage.removeItem(CONSENT_KEY);
        }
    };

    const handleEnter = () => {
        if (!agreed) {
            setHighlightConsent(true);
            return;
        }
        if (onOpen) onOpen();
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, x: '-100%' }}
            transition={{ duration: 0.5 }}
            style={{
                position: 'fixed', inset: 0, zIndex: 40, backgroundColor: '#090710',
                padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}
        >
            <style>{`
                @keyframes spinCover { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
            <div style={{
                width: '100%', maxWidth: '410px', height: '100%', maxHeight: '780px',
                border: '2px solid rgba(226, 194, 117, 0.55)', borderRadius: '20px', padding: '6px'
            }}>
                <div style={{
                    width: '100%', height: '100%', border: '1px solid rgba(226, 194, 117, 0.25)',
                    borderRadius: '15px', padding: '28px 16px 22px', display: 'flex',
                    flexDirection: 'column', justifyContent: 'space-between', alignItems: 'center',
                    background: 'radial-gradient(circle at 50% 45%, #1a152e 0%, #0d0a16 100%)'
                }}>
                    <div style={{ textAlign: 'center' }}>
                        <h1 style={{ fontFamily: "'Cinzel Decorative', serif", fontSize: '18px', color: '#ffe066', margin: '0 0 6px 0' }}>
                            Книга Теней и Звёзд
                        </h1>
                        <p style={{ margin: 0, fontSize: '13px', color: '#94a3b8' }}>Твой личный навигатор по звёздам и судьбе</p>
                    </div>

                    <div
                        onClick={handleEnter}
                        style={{
                            width: 'min(305px, 76vw)', aspectRatio: '1 / 1', borderRadius: '50%',
                            border: '1px solid rgba(167, 139, 250, 0.35)',
                            background: 'radial-gradient(circle, #130f24 0%, #090710 100%)',
                            boxShadow: '0 0 25px rgba(108, 92, 231, 0.2)',
                            position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer', overflow: 'hidden'
                        }}
                    >
                        <div ref={svgContainerRef} style={{ position: 'absolute', inset: '2px', animation: 'spinCover 180s linear infinite' }} />

                        <div style={{
                            position: 'relative', zIndex: 2, width: '134px', height: '134px', borderRadius: '50%',
                            background: 'radial-gradient(circle, rgba(13, 10, 22, 0.28) 0%, rgba(13, 10, 22, 0.05) 75%, transparent 100%)',
                            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                            textAlign: 'center', padding: '10px',
                            textShadow: '0 1px 6px rgba(0, 0, 0, 0.95), 0 0 12px rgba(9, 7, 16, 0.9)'
                        }}>
                            <span style={{ fontSize: '9px', textTransform: 'uppercase', letterSpacing: '1.2px', color: '#e2c275', marginBottom: '4px', fontWeight: 700 }}>
                                {modeName}
                            </span>
                            <span style={{ fontSize: '10.5px', color: '#f3e8ff', fontStyle: 'italic', lineHeight: 1.3 }}>
                                {adviceOfDay}
                            </span>
                        </div>
                    </div>

                    <div onClick={handleEnter} style={{ textAlign: 'center', cursor: 'pointer', width: '100%' }}>
                        <p style={{ margin: 0, fontSize: '13.5px', color: '#a78bfa' }}>
                            ✧ Коснитесь знамения, чтобы открыть ✧
                        </p>
                        <div
                            onClick={(e) => e.stopPropagation()}
                            style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                                marginTop: '12px', padding: '8px 12px', borderRadius: '10px',
                                border: highlightConsent ? '1px solid #ffe066' : '1px solid rgba(226, 194, 117, 0.25)',
                                background: 'rgba(13, 10, 20, 0.75)'
                            }}
                        >
                            <input
                                type="checkbox"
                                checked={agreed}
                                onChange={(e) => handleToggleConsent(e.target.checked)}
                                style={{ width: '16px', height: '16px', accentColor: '#e2c275', cursor: 'pointer' }}
                            />
                            <span onClick={() => handleToggleConsent(!agreed)} style={{ color: '#94a3b8', fontSize: '11.5px', cursor: 'pointer' }}>
                                Согласен с <span style={{ color: '#e2c275', textDecoration: 'underline' }}>Условиями и Политикой данных</span>
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
