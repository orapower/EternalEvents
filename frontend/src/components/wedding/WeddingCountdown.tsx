import { useCountdown } from '../../hooks/useCountdown';

interface Props {
  weddingDate: string | null;
}

export function WeddingCountdown({ weddingDate }: Props) {
  const { days, hours, minutes, seconds, state } = useCountdown(weddingDate);

  if (state === 'nodate') return <span className="countdown-nodate">No date set</span>;
  if (state === 'past') return <span className="countdown-past">Wedding day has passed</span>;
  if (state === 'today') return <span className="countdown-today">Today!</span>;

  return (
    <div className="countdown-units">
      <div className="countdown-unit">
        <span className="countdown-number">{days}</span>
        <span className="countdown-label">days</span>
      </div>
      <div className="countdown-unit">
        <span className="countdown-number">{hours}</span>
        <span className="countdown-label">hrs</span>
      </div>
      <div className="countdown-unit">
        <span className="countdown-number">{String(minutes).padStart(2, '0')}</span>
        <span className="countdown-label">min</span>
      </div>
      <div className="countdown-unit">
        <span className="countdown-number">{String(seconds).padStart(2, '0')}</span>
        <span className="countdown-label">sec</span>
      </div>
    </div>
  );
}
