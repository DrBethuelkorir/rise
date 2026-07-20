import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ApiService from '../../service/ApiService';
import { useAuth } from '../../context/AuthContext';
import type { Booking } from '../../types';

const MyBookingsPage = () => {
  const location = useLocation();
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const loadBookings = async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    try {
      const data = await ApiService.getUserBookings(user.id);
      setBookings(Array.isArray(data) ? data : data?.content || []);
    } catch (err) {
      console.error('Failed to fetch bookings:', err);
      setError('Unable to load your bookings right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (location.state?.confirmationCode) {
      setSuccessMessage(`Booking confirmed: ${location.state.confirmationCode}`);
    }
    void loadBookings();
  }, [user?.id, location.state]);

  const handleCancel = async (bookingId?: number) => {
    if (!bookingId || !window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    setError('');
    try {
      await ApiService.deleteBooking(bookingId);
      await loadBookings();
    } catch (err) {
      console.error('Failed to cancel booking:', err);
      setError('Failed to cancel booking. Please try again.');
    }
  };

  if (loading) {
    return <div className="page-state">Loading your bookings…</div>;
  }

  return (
    <div className="page-section">
      <div className="page-header">
        <h1>My bookings</h1>
        <Link to="/rooms" className="button-secondary">
          Browse rooms
        </Link>
      </div>

      {successMessage ? <div className="success-message">{successMessage}</div> : null}
      {error ? <div className="error-message">{error}</div> : null}

      {bookings.length === 0 ? (
        <div className="card">You don't have any bookings yet.</div>
      ) : (
        <div className="bookings-list">
          {bookings.map((booking) => (
            <div className="card booking-card" key={booking.id || booking.bookingId}>
              <div className="booking-header">
                <h3>{booking.roomName || booking.room?.roomType || 'Room'}</h3>
                <span className="pill">{booking.status || 'Confirmed'}</span>
              </div>
              <p>
                <strong>Confirmation:</strong> {booking.confirmationCode || 'N/A'}
              </p>
              <p>
                <strong>Check-in:</strong> {booking.checkInDate || '—'}
              </p>
              <p>
                <strong>Check-out:</strong> {booking.checkOutDate || '—'}
              </p>
              <p>
                <strong>Total:</strong> ${booking.totalPrice || 0}
              </p>
              {booking.specialRequests ? (
                <p>
                  <strong>Special requests:</strong> {booking.specialRequests}
                </p>
              ) : null}
              <button type="button" className="button-secondary" onClick={() => void handleCancel(booking.id || booking.bookingId)}>
                Cancel booking
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookingsPage;
