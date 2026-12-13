import { useState, useEffect } from 'react';

export default function useTransit() {
  const [transitData, setTransitData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Загружаем транзиты при монтировании
  useEffect(() => {
    loadTransits();
  }, []);

  const loadTransits = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/v1/transit');
      
      if (!response.ok) throw new Error('Ошибка загрузки транзитов');
      
      const data = await response.json();
      setTransitData(data);
    } catch (err: any) {
      setError(err.message || 'Не удалось загрузить транзиты');
    } finally {
      setLoading(false);
    }
  };

  return {
    transitData,
    loading,
    error,
    loadTransits,
  };
}