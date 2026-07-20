import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../service/ApiService';
import type { Room } from '../../types';

const BookingPage = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({
    guestName: user?.name || '',
    guestEmail: user?.email || '',
    guestPhone: user?.phone || '',
    specialRequests: '',
  });
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setCheckIn(params.get('checkIn') || '');
    setCheckOut(params.get('checkOut') || '');
  }, [location.search]);

  useEffect(() => {
    setForm((current) => ({
      ...current,
      guestName: user?.name || '',
      guestEmail: user?.email || '',
      guestPhone: user?.phone || '',
    }));
  }, [user]);

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const data = await ApiService.getRoomById(Number(roomId));
        setRoom(data);
      } catch (err) {
        console.error('Failed to load room:', err);
        setError('Unable to load room information.');
      } finally {
        setLoading(false);
      }
    };

    void fetchRoom();
  }, [roomId]);

  const parseDate = (value: string) => {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  };

  const nights = useMemo(() => {
    const start = parseDate(checkIn);
    const end = parseDate(checkOut);
    if (!start || !end) return 0;
    const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }, [checkIn, checkOut]);

  const totalPrice = useMemo(() => (room?.roomPrice || 0) * nights, [room?.roomPrice, nights]);

  const formatDate = (value: string) => {
    const d = parseDate(value);
    if (!d) return '';
    return d.toISOString().split('T')[0];
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!checkIn || !checkOut || nights <= 0) {
      setError('Please select valid check-in and check-out dates.');
      return;
    }

    let userId = user?.id ?? JSON.parse(localStorage.getItem('user') || '{}')?.id;

    if (!userId) {
      try {
        const profile = await ApiService.getUserProfile();
        userId = profile?.user?.id || profile?.id || undefined;
      } catch {
        // ignore
      }
    }

    if (!isAuthenticated || !userId) {
      navigate('/login', { state: { from: { pathname: `${location.pathname}${location.search}` } } });
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        guestName: form.guestName,
        guestEmail: form.guestEmail,
        guestPhone: form.guestPhone,
        specialRequests: form.specialRequests,
        checkInDate: formatDate(checkIn),
        checkOutDate: formatDate(checkOut),
        totalPrice,
      };

      const response = await ApiService.addBooking(Number(roomId), Number(userId), payload);
      const confirmation = response?.confirmationCode || response?.booking?.confirmationCode || response?.data?.confirmationCode || 'N/A';
      setSuccess(`Booking confirmed! Your code is ${confirmation}`);
      navigate('/my-bookings', { state: { confirmationCode: confirmation } });
    } catch (err: unknown) {
      console.error('Booking error:', err);
      const axiosErr = err as any;
      const message = axiosErr?.response?.data?.message || axiosErr?.response?.data?.error || (err instanceof Error ? err.message : 'Booking could not be created.');
      setError(String(message));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="page-state">Preparing your booking…</div>;
  if (!room) return <div className="page-state">Room details not available.</div>;

  return (
    <div className="card booking-form-card">
      <h1>Complete your reservation</h1>
      <p>{room.roomType} • ${room.roomPrice} per night</p>
      <div className="booking-summary">
        <p>Check-in: {checkIn || 'Not selected'}</p>
        <p>Check-out: {checkOut || 'Not selected'}</p>
        <p>Duration: {nights} night{nights === 1 ? '' : 's'}</p>
        <p>Total: ${totalPrice}</p>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <label>
            Guest name
            <input value={form.guestName} onChange={(event) => setForm({ ...form, guestName: event.target.value })} required />
          </label>
          <label>
            Email
            <input type="email" value={form.guestEmail} onChange={(event) => setForm({ ...form, guestEmail: event.target.value })} required />
          </label>
        </div>
        <div className="form-grid">
          <label>
            Phone
            <input value={form.guestPhone} onChange={(event) => setForm({ ...form, guestPhone: event.target.value })} required />
          </label>
          <label>
            Check in
            <input type="date" value={checkIn} onChange={(event) => setCheckIn(event.target.value)} required />
          </label>
        </div>
        <label>
          Check out
          <input type="date" value={checkOut} onChange={(event) => setCheckOut(event.target.value)} required />
        </label>
        <label>
          Special requests
          <textarea value={form.specialRequests} onChange={(event) => setForm({ ...form, specialRequests: event.target.value })} rows={4} />
        </label>
        {error ? <div className="error-message">{error}</div> : null}
        {success ? <div className="success-message">{success}</div> : null}
        <button type="submit" disabled={submitting}>{submitting ? 'Processing booking...' : 'Book now'}</button>
      </form>
    </div>
  );
};

export default BookingPage;
