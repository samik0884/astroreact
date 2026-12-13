import { useState, useEffect } from 'react';

export default function useNatal() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Загружаем натальную карту при монтировании (если есть сохранённые данные)
  useEffect(() => {
    loadNatalChart();
  }, []);

  const calculateNatalChart = async (date: Date, gender: number): Promise<any> => {
    setLoading(true);
    setError('');

    try {
      // Форматируем дату для API
      const dateStr = date.toISOString().split('T')[0];
      
      const response = await fetch('/api/v1/natal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          birthDate: dateStr,
          birthTime: date.toTimeString().slice(0, 8),
          gender,
        }),
      });

      if (!response.ok) throw new Error('Ошибка расчёта натальной карты');
      
      const data = await response.json();
      return data;
    } catch (err: any) {
      setError(err.message || 'Не удалось рассчитать карту');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    calculateNatalChart,
  };
}