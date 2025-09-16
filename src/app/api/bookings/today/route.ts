import { NextResponse } from 'next/server';
import { bookingDB } from '@/lib/database';

export async function GET() {
  try {
    const todaysBookings = await bookingDB.getTodaysBookings();
    const stats = await bookingDB.getBookingStats(1); // Just today

    return NextResponse.json({
      success: true,
      data: {
        bookings: todaysBookings,
        stats: stats[0] || {
          total_slots: 0,
          booked_slots: 0,
          available_slots: 0,
          booking_percentage: 0,
          date: new Date().toISOString().split('T')[0]
        }
      }
    });

  } catch (error) {
    console.error('Today API Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch today\'s data' },
      { status: 500 }
    );
  }
}