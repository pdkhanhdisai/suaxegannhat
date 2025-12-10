
import { Booking, BookingStatus, ServiceItem } from '../types';

const BOOKINGS_KEY = 'fixgo_bookings';

export const bookingService = {
  create: (booking: Omit<Booking, 'id' | 'status' | 'createdDate'>): Booking => {
    const bookingsStr = localStorage.getItem(BOOKINGS_KEY);
    const bookings: Booking[] = bookingsStr ? JSON.parse(bookingsStr) : [];

    const newBooking: Booking = {
      ...booking,
      id: Date.now().toString(),
      status: BookingStatus.PENDING,
      createdDate: new Date().toISOString()
    };

    bookings.unshift(newBooking); // Add to top
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
    return newBooking;
  },

  updateStatus: (bookingId: string, status: BookingStatus): boolean => {
    const bookingsStr = localStorage.getItem(BOOKINGS_KEY);
    if (!bookingsStr) return false;
    
    let bookings: Booking[] = JSON.parse(bookingsStr);
    const index = bookings.findIndex(b => b.id === bookingId);
    
    if (index !== -1) {
      bookings[index].status = status;
      
      // Simulation: If Completed, ideally we should decrease stock from the shop data
      // However, since we don't have a backend, the Shop data in 'App.tsx' state is the source of truth for UI
      // In a real app, this service would call an API to update Inventory.
      
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
      return true;
    }
    return false;
  },

  getBookingsForShop: (shopId: string): Booking[] => {
    const bookingsStr = localStorage.getItem(BOOKINGS_KEY);
    if (!bookingsStr) return [];
    const bookings: Booking[] = JSON.parse(bookingsStr);
    return bookings.filter(b => b.shopId === shopId);
  },

  getBookingsForUser: (userId: string): Booking[] => {
    const bookingsStr = localStorage.getItem(BOOKINGS_KEY);
    if (!bookingsStr) return [];
    const bookings: Booking[] = JSON.parse(bookingsStr);
    return bookings.filter(b => b.userId === userId);
  }
};
