export interface Booking {
  id: string;
  business_name: string;
  room_name: string;
  time_slot: string;
  status: 'available' | 'booked' | 'unavailable';
  date: string;
  scraped_at: string;
  url: string;
}

export interface BookingStats {
  total_slots: number;
  booked_slots: number;
  available_slots: number;
  booking_percentage: number;
  date: string;
}

export interface TrendData {
  date: string;
  booking_percentage: number;
  total_bookings: number;
}