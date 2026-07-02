import { useState, useEffect } from 'react';

type CountdownState = 'future' | 'today' | 'past' | 'nodate';

export interface CountdownResult {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  state: CountdownState;
}

function localDateStr(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function compute(weddingDate: string): CountdownResult {
  if (!weddingDate) return { days: 0, hours: 0, minutes: 0, seconds: 0, state: 'nodate' };

  const todayStr = localDateStr(new Date());
  if (weddingDate === todayStr) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, state: 'today' };
  }

  const target = new Date(weddingDate + 'T00:00:00');
  const diff = target.getTime() - Date.now();

  if (diff < 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, state: 'past' };
  }

  const totalSeconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    state: 'future',
  };
}

export function useCountdown(weddingDate: string | null): CountdownResult {
  const [result, setResult] = useState<CountdownResult>(
    weddingDate ? compute(weddingDate) : { days: 0, hours: 0, minutes: 0, seconds: 0, state: 'nodate' }
  );

  useEffect(() => {
    if (!weddingDate) {
      setResult({ days: 0, hours: 0, minutes: 0, seconds: 0, state: 'nodate' });
      return;
    }
    setResult(compute(weddingDate));
    const id = setInterval(() => setResult(compute(weddingDate)), 1000);
    return () => clearInterval(id);
  }, [weddingDate]);

  return result;
}
