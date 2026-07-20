import { useEffect, useState } from 'react';
import DatePicker from 'react-datepicker';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../service/ApiService';
import type { Room } from '../../types';
import 'react-datepicker/dist/react-datepicker.css';

const RoomDetailsPage = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkIn, setCheckIn] = useState<Date | null>(new Date());
  const [checkOut, setCheckOut] = useState<Date | null>(new Date(Date.now() + 86400000));
  const [availabilityMessage, setAvailabilityMessage] = useState('');
  const [availabilityLoading, setAvailabilityLoading] = useState(false);

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const data = await ApiService.getRoomById(Number(roomId));
        setRoom(data);
      } catch (err) {
        console.error('Failed to load room:', err);
      } finally {
        setLoading(false);
      }
    };

    void fetchRoom();
  }, [roomId]);

  const buildBookingPath = () => {
    const params = new URLSearchParams();
    if (checkIn) {
      params.set('checkIn', checkIn.toISOString().slice(0, 10));
    }
    if (checkOut) {
      params.set('checkOut', checkOut.toISOString().slice(0, 10));
    }
    return `/book-room/${roomId}?${params.toString()}`;
  };

  const handleBook = () => {
    const target = buildBookingPath();

    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: target } } });
      return;
    }

    navigate(target);
  };

  const handleCheckAvailability = async () => {
    if (!room) {
      return;
    }

    if (!checkIn || !checkOut) {
      setAvailabilityMessage('Please select both check-in and check-out dates.');
      return;
    }

    if (checkOut <= checkIn) {
      setAvailabilityMessage('Check-out must be after check-in.');
      return;
    }

    setAvailabilityLoading(true);
    setAvailabilityMessage('');

    try {
      const data = await ApiService.allAvailableRoomsByTypeAndDate(room.roomType || '', checkIn, checkOut);
      const availableRooms: Room[] = Array.isArray(data) ? data : data?.content || [];
      const currentId = room.id ?? room.roomId;
      const found = availableRooms.some((availableRoom) => availableRoom.id === currentId || availableRoom.roomId === currentId);

      setAvailabilityMessage(found ? 'This room appears available for your selected dates.' : 'This room is not available for the selected dates.');
    } catch (err) {
      console.error('Failed availability check:', err);
      setAvailabilityMessage('Unable to verify availability right now.');
    } finally {
      setAvailabilityLoading(false);
    }
  };

  if (loading) {
    return <div className="page-state">Loading room details…</div>;
  }

  if (!room) {
    return <div className="page-state">The room you requested could not be found.</div>;
  }

  const image = room.photo || room.photoUrl || room.images?.[0] || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80';

  return (
    <div className="room-details">
      <div className="card hero-card">
        <img src={image} alt={room.roomType} />
        <div>
          <span className="pill">{room.roomType}</span>
          <h1>{room.roomType} Suite</h1>
          <p>{room.roomDescription}</p>
          <div className="stat-row">
            <div>
              <strong>${room.roomPrice}</strong>
              <span>per night</span>
            </div>
            <div>
              <strong>Flexible</strong>
              <span>Free cancellation</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Select your stay</h2>
        <div className="date-grid">
          <label>
            Check in
            <DatePicker selected={checkIn} onChange={(date: Date | null) => setCheckIn(date)} minDate={new Date()} />
          </label>
          <label>
            Check out
            <DatePicker selected={checkOut} onChange={(date: Date | null) => setCheckOut(date)} minDate={checkIn ?? new Date()} />
          </label>
        </div>
        <div className="availability-row">
          <button type="button" className="button-secondary" onClick={handleCheckAvailability} disabled={availabilityLoading}>
            {availabilityLoading ? 'Checking availability...' : 'Check availability'}
          </button>
          <button type="button" className="button-primary" onClick={handleBook} disabled={!checkIn || !checkOut || checkOut <= checkIn}>
            Book this room
          </button>
        </div>
        {availabilityMessage ? <p className="hint">{availabilityMessage}</p> : null}
      </div>
    </div>
  );
};

export default RoomDetailsPage;
