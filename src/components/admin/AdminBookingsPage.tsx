import { useEffect, useState } from 'react';
import ApiService from '../../service/ApiService';
import type { Booking } from '../../types';

const AdminBookingsPage = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [search, setSearch] = useState('');

  const loadBookings = async () => {
    const data = await ApiService.getAllBookings();
    setBookings(Array.isArray(data) ? data : data?.content || []);
  };

  useEffect(() => {
    void loadBookings();
  }, []);

  const handleSearch = async () => {
    if (!search.trim()) {
      await loadBookings();
      return;
    }

    try {
      const response = await ApiService.getBookingByConfirmationCode(search.trim());
      const booking = response?.data || response;
      setBookings(Array.isArray(booking) ? booking : booking ? [booking] : []);
    } catch {
      setBookings([]);
    }
  };

  const handleDelete = async (bookingId?: number) => {
    if (!bookingId || !window.confirm('Delete this booking? This action cannot be undone.')) {
      return;
    }
    await ApiService.deleteBooking(bookingId);
    await loadBookings();
  };

  return (
    <div style={{ display: 'grid', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0 }}>Manage bookings</h1>
          <p style={{ margin: '8px 0 0', color: '#6B6B6B' }}>Search bookings by confirmation code and delete any entry.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search confirmation code"
            style={{ padding: '12px 14px', borderRadius: '12px', border: '1px solid #D8D8D8', minWidth: '300px' }}
          />
          <button type="button" onClick={handleSearch} style={{ backgroundColor: '#1A2A3A', color: '#FFFFFF', border: 'none', borderRadius: '12px', padding: '12px 18px', cursor: 'pointer' }}>Search</button>
          <button type="button" onClick={() => { setSearch(''); void loadBookings(); }} style={{ backgroundColor: '#F2F2F2', border: '1px solid #D8D8D8', borderRadius: '12px', padding: '12px 18px', cursor: 'pointer' }}>Reset</button>
        </div>
      </div>

      <section style={{ backgroundColor: '#FFFFFF', borderRadius: '18px', padding: '24px', boxShadow: '0 18px 40px rgba(26, 42, 58, 0.08)' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ color: '#4C5E7D' }}>
                <th style={{ padding: '14px 16px', borderBottom: '1px solid #E6E6E6' }}>Booking ID</th>
                <th style={{ padding: '14px 16px', borderBottom: '1px solid #E6E6E6' }}>Room</th>
                <th style={{ padding: '14px 16px', borderBottom: '1px solid #E6E6E6' }}>Guest Name</th>
                <th style={{ padding: '14px 16px', borderBottom: '1px solid #E6E6E6' }}>Email</th>
                <th style={{ padding: '14px 16px', borderBottom: '1px solid #E6E6E6' }}>Check-In</th>
                <th style={{ padding: '14px 16px', borderBottom: '1px solid #E6E6E6' }}>Check-Out</th>
                <th style={{ padding: '14px 16px', borderBottom: '1px solid #E6E6E6' }}>Total</th>
                <th style={{ padding: '14px 16px', borderBottom: '1px solid #E6E6E6' }}>Status</th>
                <th style={{ padding: '14px 16px', borderBottom: '1px solid #E6E6E6' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking, index) => (
                <tr key={booking.id || booking.bookingId} style={{ backgroundColor: index % 2 === 0 ? '#F9F8F6' : '#FFFFFF' }}>
                  <td style={{ padding: '14px 16px' }}>{booking.id || booking.bookingId}</td>
                  <td style={{ padding: '14px 16px' }}>{booking.roomName || booking.room?.roomType || 'Room'}</td>
                  <td style={{ padding: '14px 16px' }}>{booking.guestName || 'Guest'}</td>
                  <td style={{ padding: '14px 16px' }}>{booking.guestEmail || '—'}</td>
                  <td style={{ padding: '14px 16px' }}>{booking.checkInDate || '—'}</td>
                  <td style={{ padding: '14px 16px' }}>{booking.checkOutDate || '—'}</td>
                  <td style={{ padding: '14px 16px' }}>${booking.totalPrice || 0}</td>
                  <td style={{ padding: '14px 16px' }}>{booking.status || 'Booked'}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <button type="button" onClick={() => void handleDelete(Number(booking.id || booking.bookingId))} style={{ backgroundColor: '#F8D7DA', border: 'none', borderRadius: '10px', padding: '10px 14px', cursor: 'pointer', color: '#9D1F25' }}>Delete</button>
                  </td>
                </tr>
              ))}
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ padding: '20px', textAlign: 'center', color: '#6B6B6B' }}>No bookings found.</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminBookingsPage;
