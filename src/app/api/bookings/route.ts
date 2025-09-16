import { NextRequest, NextResponse } from 'next/server';
import { bookingDB } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const business = searchParams.get('business');
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '100');

    // Get bookings with optional filters
    let bookings = await bookingDB.getBookings();

    // Apply filters
    if (date) {
      bookings = bookings.filter(booking => booking.date === date);
    }
    if (business) {
      bookings = bookings.filter(booking => 
        booking.business_name.toLowerCase().includes(business.toLowerCase())
      );
    }
    if (status) {
      bookings = bookings.filter(booking => booking.status === status);
    }

    // Apply limit
    bookings = bookings.slice(0, limit);

    return NextResponse.json({
      success: true,
      data: bookings,
      count: bookings.length
    });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch bookings' },
      { status: 500 }
    );
  }
}

// POST endpoint for manual scraping trigger
export async function POST() {
  try {
    // Trigger manual scrape (useful for testing)
    const response = await fetch(`${process.env.NEXTAUTH_URL}/api/scrape`, {
      method: 'POST',
    });
    
    const result = await response.json();
    
    return NextResponse.json({
      success: true,
      message: 'Manual scrape triggered',
      data: result
    });

  } catch (error) {
    console.error('Manual scrape error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to trigger scrape' },
      { status: 500 }
    );
  }
}