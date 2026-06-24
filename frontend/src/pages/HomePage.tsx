import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Wedding } from '../types';

export function HomePage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || loading) return;
    api.get<Wedding[]>('/api/weddings').then(weddings => {
      if (weddings.length === 1) {
        navigate(`/weddings/${weddings[0].id}`, { replace: true });
      } else {
        navigate('/weddings', { replace: true });
      }
    }).catch(() => navigate('/weddings', { replace: true }));
  }, [user, loading, navigate]);

  if (loading) return null;
  if (user) return null;

  return (
    <main className="home-page">
      <div className="hero">
        <h1>Eternal Events</h1>
        <p className="tagline">Beautiful wedding planning, made simple.</p>
        <p>Plan every detail of your special day — manage events, guests, and RSVPs in one place.</p>
        <div className="hero-actions">
          <Link to="/register" className="btn btn-primary">Get Started</Link>
          <Link to="/login" className="btn btn-secondary">Log In</Link>
        </div>
      </div>
      <section className="features">
        <div className="feature">
          <h2>Guest Management</h2>
          <p>Add guests, track RSVPs, and organize who's invited to each event.</p>
        </div>
        <div className="feature">
          <h2>Drag & Drop Assignments</h2>
          <p>Quickly assign guests to events with an intuitive drag-and-drop interface.</p>
        </div>
        <div className="feature">
          <h2>Live Dashboard</h2>
          <p>See your guest counts and RSVP status at a glance from your wedding dashboard.</p>
        </div>
      </section>
    </main>
  );
}
