import { useState, useEffect } from 'react';

export default function useSynastry() {
  const [synastryData, setSynastryData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Загружаем совместимость душ при монтировании
  useEffect(() => {
    loadSynastry();
  }, []);

  const loadSynastry = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/v1/synastry');
      
      if (!response.ok) throw new Error('Ошибка загрузки совместимости');
      
      const data = await response.json();
      setSynastryData(data);
    } catch (err: any) {
      setError(err.message || 'Не удалось загрузить совместимость');
    } finally {
      setLoading(false);
    }
  };

  return {
    synastryData,
    loading,
    error,
    loadSynastry,
  };
}