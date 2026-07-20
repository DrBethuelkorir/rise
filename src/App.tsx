import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Navbar from './common/Navbar';
import Footer from './common/Footer';
import Homepage from './Home/Homepage';
import LoginPage from './components/auth/LoginPage';
import RegisterPage from './components/auth/RegisterPage';
import RoomListPage from './components/rooms/RoomListPage';
import RoomDetailsPage from './components/rooms/RoomDetailsPage';
import BookingPage from './components/bookings/BookingPage';
import ProfilePage from './components/user/ProfilePage';
import MyBookingsPage from './components/user/MyBookingsPage';
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboardPage from './components/admin/AdminDashboardPage';
import AdminRoomsPage from './components/admin/AdminRoomsPage';
import AdminBookingsPage from './components/admin/AdminBookingsPage';
import AdminUsersPage from './components/admin/AdminUsersPage';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, AdminRoute } from './service/guard';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Navbar />
          <main className="page-content">
            <Routes>
              <Route path="/" element={<Homepage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/rooms" element={<RoomListPage />} />
              <Route path="/rooms/:roomId" element={<RoomDetailsPage />} />
              <Route path="/book-room/:roomId" element={<ProtectedRoute element={<BookingPage />} />} />
              <Route path="/profile" element={<ProtectedRoute element={<ProfilePage />} />} />
              <Route path="/my-bookings" element={<ProtectedRoute element={<MyBookingsPage />} />} />
              <Route path="/admin" element={<AdminRoute element={<AdminLayout />} />}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="rooms" element={<AdminRoomsPage />} />
                <Route path="bookings" element={<AdminBookingsPage />} />
                <Route path="users" element={<AdminUsersPage />} />
              </Route>
              <Route path="*" element={<div className="card"><h1>Page not found</h1><p>The page you requested does not exist.</p></div>} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
