
export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface ServiceOption {
  id: string;
  name: string; // e.g., "Castrol Power 1", "Honda Genuine"
  brand?: string; // e.g., "Castrol"
  spec?: string; // e.g., "0.8L", "10W-40"
  price: number;
  stock?: number; // Inventory count
}

export interface ServiceItem {
  id: string;
  name: string;
  price: number; // Base price (used for sorting or if no range provided)
  priceRange?: string; // e.g. "50.000 - 100.000" or "Liên hệ"
  options?: ServiceOption[]; // Variants
  stock?: number; // Optional stock for the service itself
}

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  description: string;
  category: 'part' | 'vehicle';
  brand?: string;
  spec?: string;
  stock: number; // Inventory count
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  rating: number; // 1-5
  comment: string;
  date: string;
}

export interface Shop {
  id: string;
  ownerId?: string; // Links to a User ID
  name: string;
  ownerName: string;
  coordinates: Coordinates;
  address: string;
  services: ServiceItem[]; 
  description: string;
  rating: number;
  reviewCount: number;
  distance?: number; // Calculated at runtime
  products: Product[];
  reviews: Review[];
  isOpen: boolean; // Calculated status
  openTime: string; // Format "HH:mm" e.g. "08:00"
  closeTime: string; // Format "HH:mm" e.g. "20:00"
  phone: string;
  image?: string; // Main shop image
}

export interface User {
  id: string;
  phone: string;
  password?: string; // In real app, never store plain text
  name: string;
  role: 'customer' | 'mechanic';
}

export enum ViewState {
  INTRO = 'INTRO',
  LOGIN = 'LOGIN',
  HOME = 'HOME',
  REGISTER = 'REGISTER',
  DETAIL = 'DETAIL',
  PROFILE = 'PROFILE',
  SHOP_MANAGER = 'SHOP_MANAGER',
  MY_BOOKINGS = 'MY_BOOKINGS',
}

export enum BookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  REJECTED = 'REJECTED'
}

export interface Booking {
  id: string;
  shopId: string;
  shopName: string;
  userId: string;
  userName: string;
  userPhone: string;
  selectedServices: ServiceItem[];
  issueDescription: string;
  time: string; // Requested time
  totalEstimatedPrice: number;
  status: BookingStatus;
  createdDate: string;
  isSOS?: boolean; // Emergency flag
}

export interface Notification {
  id: string;
  userId: string; // Recipient
  title: string;
  message: string;
  isRead: boolean;
  date: string;
  type: 'BOOKING' | 'SYSTEM' | 'SOS';
  relatedId?: string; // e.g., bookingId
}

export interface RevenueStat {
  date: string;
  revenue: number;
  orders: number;
}
