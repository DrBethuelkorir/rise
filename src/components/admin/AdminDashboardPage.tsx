import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ApiService from '../../service/ApiService';
import type { Booking, Room, User } from '../../types';

const statStyle = (background: string) => ({
  background,
  borderRadius: '16px',
  padding: '24px',
  boxShadow: '0 18px 40px rgba(26, 42, 58, 0.08)',
});

const AdminDashboardPage = () => {
  const navigate = useNavigate();
  const { role } = useAuth();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    const loadStats = async () => {
      const [roomData, bookingData, userData] = await Promise.all([
        ApiService.getAllRooms(),
        ApiService.getAllBookings(),
        ApiService.getAllUsers(),
      ]);

      setRooms(Array.isArray(roomData) ? roomData : roomData?.content || []);
      const bookingArray = Array.isArray(bookingData) ? bookingData : bookingData?.content || [];
      setBookings(bookingArray);
      setUsers(Array.isArray(userData) ? userData : userData?.content || []);
    };

    void loadStats();
  }, []);

  const revenue = bookings.reduce((total, booking) => total + (Number(booking.totalPrice) || 0), 0);
  const recentBookings = bookings.slice(0, 5);
  const normalizedRole = role?.trim().toUpperCase();
  const displayRole = normalizedRole ? (normalizedRole.startsWith('ROLE_') ? normalizedRole.replace(/^ROLE_/, '') : normalizedRole) : 'User';

  return (
    <div style={{ display: 'grid', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <p style={{ margin: 0, color: '#6B6B6B', textTransform: 'uppercase', letterSpacing: '1px' }}>Logged in as {displayRole}</p>
          <h1 style={{ margin: '8px 0 0', fontSize: '32px' }}>Admin dashboard</h1>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button type="button" onClick={() => navigate('/admin/rooms')} style={{ backgroundColor: '#C9A84C', color: '#1A2A3A', border: 'none', borderRadius: '12px', padding: '12px 18px', cursor: 'pointer' }}>
            Manage rooms
          </button>
          <button type="button" onClick={() => navigate('/admin/bookings')} style={{ backgroundColor: '#1A2A3A', color: '#FFFFFF', border: 'none', borderRadius: '12px', padding: '12px 18px', cursor: 'pointer' }}>
            Manage bookings
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
        <div style={statStyle('#D9F2FF')}>
          <p style={{ margin: 0, color: '#4C5980' }}>Total Rooms</p>
          <h2 style={{ margin: '16px 0 0', fontSize: '42px' }}>{rooms.length}</h2>
        </div>
        <div style={statStyle('#D9F0D9')}>
          <p style={{ margin: 0, color: '#4A6A4B' }}>Total Bookings</p>
          <h2 style={{ margin: '16px 0 0', fontSize: '42px' }}>{bookings.length}</h2>
        </div>
        <div style={statStyle('#FFF1D6')}>
          <p style={{ margin: 0, color: '#7A5B30' }}>Total Users</p>
          <h2 style={{ margin: '16px 0 0', fontSize: '42px' }}>{users.length}</h2>
        </div>
        <div style={statStyle('#F3D9F9')}>
          <p style={{ margin: 0, color: '#7A4A7C' }}>Revenue</p>
          <h2 style={{ margin: '16px 0 0', fontSize: '42px' }}>${revenue.toFixed(2)}</h2>
        </div>
      </div>

      <div style={{ display: 'grid', gap: '20px' }}>
        <section style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '24px', boxShadow: '0 18px 40px rgba(26, 42, 58, 0.08)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0 }}>Recent bookings</h2>
            <span style={{ color: '#6B6B6B' }}>{recentBookings.length} latest</span>
          </div>
          <div style={{ marginTop: '20px', display: 'grid', gap: '14px' }}>
            {recentBookings.length === 0 ? (
              <p style={{ margin: 0, color: '#6B6B6B' }}>No recent bookings to display.</p>
            ) : (
              recentBookings.map((booking) => (
                <div key={booking.id || booking.bookingId} style={{ display: 'grid', gridTemplateColumns: '1fr 180px', gap: '12px', padding: '18px', borderRadius: '14px', backgroundColor: '#F7F5F2' }}>
                  <div>
                    <p style={{ margin: 0, fontWeight: 700 }}>{booking.guestName || 'Guest'}</p>
                    <p style={{ margin: '8px 0 0', color: '#6B6B6B' }}>{booking.roomName || booking.room?.roomType || 'Room'}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ margin: 0, color: '#4C5E7D' }}>{booking.confirmationCode || 'N/A'}</p>
                    <p style={{ margin: '8px 0 0', color: '#6B6B6B' }}>{booking.checkInDate || '—'} → {booking.checkOutDate || '—'}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <section style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '24px', boxShadow: '0 18px 40px rgba(26, 42, 58, 0.08)' }}>
            <h3 style={{ marginTop: 0 }}>Bookings by month</h3>
            <p style={{ color: '#6B6B6B' }}>Chart visualization placeholder</p>
          </section>
          <section style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '24px', boxShadow: '0 18px 40px rgba(26, 42, 58, 0.08)' }}>
            <h3 style={{ marginTop: 0 }}>Revenue by month</h3>
            <p style={{ color: '#6B6B6B' }}>Chart visualization placeholder</p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
