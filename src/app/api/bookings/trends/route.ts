import { NextRequest, NextResponse } from 'next/server';
import { bookingDB } from '@/lib/database';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get('days') || '30');
    const business = searchParams.get('business');

    const trendData = await bookingDB.getTrendData(days);
    const weeklyStats = await bookingDB.getBookingStats(7);
    const monthlyStats = await bookingDB.getBookingStats(30);

    // Filter by business if specified
    let filteredData = trendData;
    if (business) {
      // This would need to be implemented in the database layer
      // For now, we'll return all data
    }

    // Calculate trend direction
    const recentData = filteredData.slice(-7);
    const olderData = filteredData.slice(-14, -7);
    const recentAvg = recentData.reduce((sum, day) => sum + day.booking_percentage, 0) / recentData.length || 0;
    const olderAvg = olderData.reduce((sum, day) => sum + day.booking_percentage, 0) / olderData.length || 0;
    const trendDirection = recentAvg > olderAvg ? 'up' : recentAvg < olderAvg ? 'down' : 'stable';

    return NextResponse.json({
      success: true,
      data: {
        daily_trends: filteredData,
        weekly_stats: weeklyStats,
        monthly_stats: monthlyStats,
        trend_direction: trendDirection,
        trend_percentage: Math.abs(recentAvg - olderAvg).toFixed(1)
      }
    });

  } catch (error) {
    console.error('Trends API Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch trends data' },
      { status: 500 }
    );
  }
}