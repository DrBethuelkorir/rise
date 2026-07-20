import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ApiService from '../../service/ApiService';
import { useAuth } from '../../context/AuthContext';
import type { Room } from '../../types';

const RoomListPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomTypes, setRoomTypes] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [roomTypeFilter, setRoomTypeFilter] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const roomResponse = await ApiService.getAllRooms();
        const roomsList = Array.isArray(roomResponse) ? roomResponse : roomResponse?.content || [];
        setRooms(roomsList);

        const typesResponse = await ApiService.getRoomTypes();
        const typeList = Array.isArray(typesResponse) ? typesResponse : typesResponse?.content || [];
        setRoomTypes(typeList);
      } catch (err) {
        console.error('Failed to fetch rooms or room types:', err);
        setError('Unable to load rooms right now.');
      } finally {
        setLoading(false);
      }
    };

    void fetchData();
  }, []);

  const filteredRooms = useMemo(() => {
    if (!roomTypeFilter) {
      return rooms;
    }

    return rooms.filter((room) =>
      String(room.roomType || '').toLowerCase().includes(roomTypeFilter.toLowerCase()),
    );
  }, [rooms, roomTypeFilter]);

  const fetchAllRooms = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await ApiService.getAllRooms();
      setRooms(Array.isArray(data) ? data : data?.content || []);
    } catch (err) {
      console.error('Failed to load rooms:', err);
      setError('Unable to load rooms.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    setError('');

    try {
      if (checkIn && checkOut) {
        const data = await ApiService.allAvailableRoomsByTypeAndDate(
          roomTypeFilter || '',
          new Date(checkIn),
          new Date(checkOut),
        );
        setRooms(Array.isArray(data) ? data : data?.content || []);
      } else {
        await fetchAllRooms();
      }
    } catch (err) {
      console.error('Search failed:', err);
      setError('Unable to check availability right now.');
      await fetchAllRooms();
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    setRoomTypeFilter('');
    setCheckIn('');
    setCheckOut('');
    await fetchAllRooms();
  };

  if (loading) {
    return <div className="page-state">Loading rooms…</div>;
  }

  return (
    <div className="page-section">
      <div className="card filters-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Curated stays</p>
            <h2>Find your ideal retreat</h2>
          </div>
        </div>
        <div className="filter-grid">
          <label>
            Room type
            <select value={roomTypeFilter} onChange={(event) => setRoomTypeFilter(event.target.value)}>
              <option value="">All room types</option>
              {roomTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>
          <label>
            Check in
            <input type="date" value={checkIn} onChange={(event) => setCheckIn(event.target.value)} />
          </label>
          <label>
            Check out
            <input type="date" value={checkOut} onChange={(event) => setCheckOut(event.target.value)} />
          </label>
          <button type="button" className="button-primary" onClick={() => void handleSearch()}>
            Check availability
          </button>
          <button type="button" className="button-secondary" onClick={() => void handleClear()}>
            Clear filters
          </button>
        </div>
        {error ? <div className="error-message">{error}</div> : null}
      </div>

      <div className="rooms-grid">
        {filteredRooms.length === 0 ? (
          <div className="card">No rooms available.</div>
        ) : (
          filteredRooms.map((room) => {
            const image =
              room.photo || room.photoUrl || room.images?.[0] ||
              'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80';

            return (
              <article className="card room-card" key={room.id || room.roomId}>
                <img src={image} alt={room.roomType} />
                <div className="room-card-body">
                  <div className="room-card-top">
                    <span className="room-badge">{room.roomType}</span>
                    <span className="price-pill">${room.roomPrice}</span>
                  </div>
                  <h3>{room.roomType}</h3>
                  <p>{room.roomDescription}</p>
                  <div className="actions-row">
                    <Link to={`/rooms/${room.id || room.roomId}`}>View details</Link>
                    <button
                      type="button"
                      onClick={() => {
                        const target = `/book-room/${room.id || room.roomId}`;
                        if (isAuthenticated) {
                          navigate(target);
                        } else {
                          navigate('/login', {
                            state: { from: { pathname: target } },
                          });
                        }
                      }}
                    >
                      Book now
                    </button>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};

export default RoomListPage;
