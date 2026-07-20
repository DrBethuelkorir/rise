import axios from 'axios';

export default class ApiService {
  static baseUrl = 'http://localhost:8080';

  private static getHeader(contentType: string | null = 'application/json') {
    const token = localStorage.getItem('token');
    const headers: Record<string, string> = {};

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    if (contentType) {
      headers['Content-Type'] = contentType;
    }

    return { headers };
  }

  static initialize() {
    axios.defaults.baseURL = ApiService.baseUrl;
    axios.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
        if (!config.headers) {
          config.headers = {} as any;
        }
        (config.headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
      }
      return config;
    });
  }

  static async registerUser(register: { name: string; email: string; phoneNumber: number; password: string; role?: string }) {
    const response = await axios.post(`${this.baseUrl}/auth/register`, register);
    return response.data;
  }

  static async loginUser(login: Record<string, string>) {
    const response = await axios.post(`${this.baseUrl}/auth/login`, login);
    return response.data;
  }

  static async getAllUsers() {
    const response = await axios.get(`${this.baseUrl}/users/all`, this.getHeader());
    return response.data;
  }

  static async getUserProfile() {
    const response = await axios.get(`${this.baseUrl}/users/get-logged-in-user`, this.getHeader());
    return response.data;
  }

  static async getUser(userId: number) {
    const response = await axios.get(`${this.baseUrl}/users/get-user-byid/${userId}`, this.getHeader());
    return response.data;
  }

  static async getUserBookings(userId: number) {
    const response = await axios.get(`${this.baseUrl}/users/get-user-bookingHistory/${userId}`, this.getHeader());
    return response.data;
  }

  static async deleteUser(userId: number) {
    const response = await axios.delete(`${this.baseUrl}/users/delete/${userId}`, this.getHeader());
    return response.data;
  }

  static async addRoom(formData: FormData) {
    const response = await axios.post(`${this.baseUrl}/rooms/add`, formData, this.getHeader(null));
    return response.data;
  }

  static async getAllRooms() {
    const response = await axios.get(`${this.baseUrl}/rooms/all`, this.getHeader());
    return response.data;
  }

  static async getRoomTypes() {
    const response = await axios.get(`${this.baseUrl}/rooms/types`, this.getHeader());
    return response.data;
  }

  static async getRoomById(roomId: number) {
    const response = await axios.get(`${this.baseUrl}/rooms/get-room-by-id/${roomId}`, this.getHeader());
    return response.data;
  }

  static async allAvailableRooms() {
    const response = await axios.get(`${this.baseUrl}/rooms/all-available-rooms`, this.getHeader());
    return response.data;
  }

  static async allAvailableRoomsByTypeAndDate(roomType: string, checkInDate: Date, checkOutDate: Date) {
    const response = await axios.get(`${this.baseUrl}/rooms/available-rooms-by-date-and-type?roomType=${roomType}&checkInDate=${checkInDate.toISOString()}&checkOutDate=${checkOutDate.toISOString()}`, this.getHeader());
    return response.data;
  }

  static async updateRoom(roomId: number, formData: FormData) {
    const response = await axios.put(`${this.baseUrl}/rooms/update${roomId}`, formData, this.getHeader(null));
    return response.data;
  }

  static async deleteRoom(roomId: number) {
    const response = await axios.delete(`${this.baseUrl}/rooms/delete/${roomId}`, this.getHeader());
    return response.data;
  }

  static async addBooking(roomId: number, userId: number, booking: Record<string, unknown>) {
    const response = await axios.post(`${this.baseUrl}/bookings/book-room/${roomId}/${userId}`, booking, this.getHeader());
    return response.data;
  }

  static async getAllBookings() {
    const response = await axios.get(`${this.baseUrl}/bookings/AllBookings`, this.getHeader());
    return response.data;
  }

  static getBookingByConfirmationCode(confirmationCode: string) {
    return axios.get(`${this.baseUrl}/bookings/get-Booking-byConfirmationCode/${confirmationCode}`, this.getHeader());
  }

  static async deleteBooking(bookingId: number) {
    const response = await axios.delete(`${this.baseUrl}/bookings/delete/${bookingId}`, this.getHeader());
    return response.data;
  }

  static logoutUser() {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('user');
  }

  static isAuthenticated() {
    return Boolean(localStorage.getItem('token'));
  }

  static isAdmin() {
    const rawRole = localStorage.getItem('role');
    if (!rawRole) {
      return false;
    }

    const role = rawRole.trim().toUpperCase();
    const normalizedRole = role.startsWith('ROLE_') ? role.replace(/^ROLE_/, '') : role;
    return normalizedRole === 'ADMIN';
  }

  static isUser() {
    const rawRole = localStorage.getItem('role');
    if (!rawRole) {
      return false;
    }

    const role = rawRole.trim().toUpperCase();
    return role === 'USER' || role === 'ROLE_USER';
  }
}

