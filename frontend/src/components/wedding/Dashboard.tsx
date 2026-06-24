import { DashboardEvent } from '../../types';

const STATUS_LABELS: Record<string, string> = {
  total: 'Total',
  newlyAdded: 'Newly Added',
  invited: 'Invited',
  accepted: 'Accepted',
  declined: 'Declined',
};

const STATUS_COLORS: Record<string, string> = {
  newlyAdded: '#999',
  invited: '#0066cc',
  accepted: '#2a9d2a',
  declined: '#c92006',
};

interface Props {
  events: DashboardEvent[];
}

export function Dashboard({ events }: Props) {
  if (events.length === 0) {
    return <p className="empty-state">No events yet. Add your first event below.</p>;
  }

  return (
    <div className="dashboard">
      {events.map(event => (
        <div key={event.id} className="dashboard-event-card">
          <div className="dashboard-event-header">
            <h3>{event.name}</h3>
            <span className="event-date">
              {new Date(event.eventDatetime).toLocaleDateString(undefined, { dateStyle: 'medium' })}
            </span>
            <span className="event-location">{event.location}</span>
          </div>
          <div className="dashboard-counts">
            {(['total', 'newlyAdded', 'invited', 'accepted', 'declined'] as const).map(key => (
              <div key={key} className={`count-tile count-${key}`}>
                <span className="count-value" style={{ color: key !== 'total' ? STATUS_COLORS[key] : undefined }}>
                  {event.counts[key]}
                </span>
                <span className="count-label">{STATUS_LABELS[key]}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
