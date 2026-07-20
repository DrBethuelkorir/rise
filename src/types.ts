export interface User {
  id?: number;
  roomId?: number;
  name?: string;
  email?: string;
  phone?: string;
  phoneNumber?: number;
  role?: string;
}

export interface Room {
  id?: number;
  roomId?: number;
  roomType?: string;
  roomPrice?: number;
  roomDescription?: string;
  photo?: string;
  photoUrl?: string;
  images?: string[];
  available?: boolean;
}

export interface Booking {
  id?: number;
  bookingId?: number;
  room?: Room;
  roomName?: string;
  roomType?: string;
  checkInDate?: string;
  checkOutDate?: string;
  guestName?: string;
  guestEmail?: string;
  guestPhone?: string;
  specialRequests?: string;
  totalPrice?: number;
  status?: string;
  confirmationCode?: string;
}
