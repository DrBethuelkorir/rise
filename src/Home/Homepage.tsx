import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RoomListPage from '../components/rooms/RoomListPage';

const Homepage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleBookNow = () => {
    if (isAuthenticated) {
      navigate('/rooms');
      return;
    }

    navigate('/login', { state: { from: { pathname: '/rooms' } } });
  };

  return (
    <div>
      <section className="hero-banner card">
        <div className="hero-copy">
          <span className="pill">Luxury stays • Tailored service</span>
          <h1>Discover your perfect stay</h1>
          <p>Step into a world of refined comfort with beautifully appointed rooms, thoughtful service, and effortless booking.</p>
          <div className="hero-actions">
            <a className="button-primary" href="#rooms">Explore rooms</a>
            <button type="button" className="button-secondary" onClick={handleBookNow}>
              {isAuthenticated ? 'Book rooms' : 'Book now'}
            </button>
            {!isAuthenticated && (
              <a className="button-secondary" href="/register">Create account</a>
            )}
          </div>
        </div>
        <div className="hero-highlights">
          <div className="highlight-card">
            <strong>24/7</strong>
            <span>Concierge support</span>
          </div>
          <div className="highlight-card">
            <strong>4.9/5</strong>
            <span>Guest rating</span>
          </div>
          <div className="highlight-card">
            <strong>Free</strong>
            <span>Flexible cancellation</span>
          </div>
        </div>
      </section>
      <div id="rooms">
        <RoomListPage />
      </div>
    </div>
  );
};

export default Homepage;