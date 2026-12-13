import { useState, useEffect } from 'react';

export default function useSolarPro() {
  const [solarData, setSolarData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Загружаем соляр при монтировании
  useEffect(() => {
    loadSolarPro();
  }, []);

  const loadSolarPro = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/v1/solar-pro');
      
      if (!response.ok) throw new Error('Ошибка загрузки соляра');
      
      const data = await response.json();
      setSolarData(data);
    } catch (err: any) {
      setError(err.message || 'Не удалось загрузить соляр');
    } finally {
      setLoading(false);
    }
  };

  return {
    solarData,
    loading,
    error,
    loadSolarPro,
  };
}