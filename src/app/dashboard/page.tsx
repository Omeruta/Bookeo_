"use client";

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { BookingCard } from '@/components/dashboard/BookingCard';
import { TrendsChart } from '@/components/dashboard/TrendsChart';
import { BookingTable } from '@/components/dashboard/BookingTable';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  Activity, 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  Refresh,
  AlertCircle
} from 'lucide-react';
import { Booking, BookingStats, TrendData } from '@/types/booking';

interface DashboardData {
  todaysBookings: Booking[];
  todaysStats: BookingStats;
  trends: TrendData[];
  recentBookings: Booking[];
  loading: boolean;
  error: string | null;
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData>({
    todaysBookings: [],
    todaysStats: {
      total_slots: 0,
      booked_slots: 0,
      available_slots: 0,
      booking_percentage: 0,
      date: new Date().toISOString().split('T')[0]
    },
    trends: [],
    recentBookings: [],
    loading: true,
    error: null
  });

  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const fetchDashboardData = async () => {
    try {
      setData(prev => ({ ...prev, loading: true, error: null }));

      // Fetch today's data
      const todayResponse = await fetch('/api/bookings/today');
      const todayData = await todayResponse.json();

      // Fetch trends data
      const trendsResponse = await fetch('/api/bookings/trends?days=30');
      const trendsData = await trendsResponse.json();

      // Fetch recent bookings
      const recentResponse = await fetch('/api/bookings?limit=20');
      const recentData = await recentResponse.json();

      if (todayData.success && trendsData.success && recentData.success) {
        setData({
          todaysBookings: todayData.data.bookings || [],
          todaysStats: todayData.data.stats || {
            total_slots: 0,
            booked_slots: 0,
            available_slots: 0,
            booking_percentage: 0,
            date: new Date().toISOString().split('T')[0]
          },
          trends: trendsData.data.daily_trends || [],
          recentBookings: recentData.data || [],
          loading: false,
          error: null
        });
        setLastRefresh(new Date());
      } else {
        throw new Error('Failed to fetch dashboard data');
      }
    } catch (error) {
      console.error('Dashboard fetch error:', error);
      setData(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      }));
    }
  };

  const triggerManualScrape = async () => {
    try {
      const response = await fetch('/api/scrape', { method: 'POST' });
      const result = await response.json();
      
      if (result.success) {
        // Refresh dashboard data after successful scrape
        await fetchDashboardData();
      }
    } catch (error) {
      console.error('Manual scrape error:', error);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    
    // Auto-refresh every 5 minutes
    const interval = setInterval(fetchDashboardData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (data.loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (data.error) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Error Loading Dashboard
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">{data.error}</p>
            <Button onClick={fetchDashboardData}>
              <Refresh className="mr-2 h-4 w-4" />
              Try Again
            </Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const stats = [
    {
      name: 'Total Time Slots',
      value: data.todaysStats.total_slots.toString(),
      icon: Calendar,
      change: '+12%',
      changeType: 'increase' as const,
    },
    {
      name: 'Booked Slots',
      value: data.todaysStats.booked_slots.toString(),
      icon: Activity,
      change: '+8%',
      changeType: 'increase' as const,
    },
    {
      name: 'Available Slots',
      value: data.todaysStats.available_slots.toString(),
      icon: Clock,
      change: '-15%',
      changeType: 'decrease' as const,
    },
    {
      name: 'Booking Rate',
      value: `${data.todaysStats.booking_percentage.toFixed(1)}%`,
      icon: TrendingUp,
      change: '+4.2%',
      changeType: 'increase' as const,
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header with refresh */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
              Dashboard Overview
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Real-time booking data and analytics
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Last updated: {lastRefresh.toLocaleTimeString()}
            </p>
            <Button 
              onClick={fetchDashboardData}
              variant="outline"
              size="sm"
              disabled={data.loading}
            >
              <Refresh className={`mr-2 h-4 w-4 ${data.loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button 
              onClick={triggerManualScrape}
              size="sm"
            >
              <Activity className="mr-2 h-4 w-4" />
              Manual Scrape
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.name} className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <stat.icon className="h-8 w-8 text-primary" />
                  </div>
                  <div className="ml-4 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                        {stat.name}
                      </dt>
                      <dd className="flex items-baseline">
                        <div className="text-2xl font-semibold text-gray-900 dark:text-white">
                          {stat.value}
                        </div>
                        <div className={`ml-2 flex items-baseline text-sm font-semibold ${
                          stat.changeType === 'increase' 
                            ? 'text-green-600 dark:text-green-400' 
                            : 'text-red-600 dark:text-red-400'
                        }`}>
                          {stat.changeType === 'increase' ? (
                            <TrendingUp className="h-4 w-4 mr-1" />
                          ) : (
                            <TrendingDown className="h-4 w-4 mr-1" />
                          )}
                          {stat.change}
                        </div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Booking Rate Progress */}
        <Card>
          <CardHeader>
            <CardTitle>Today's Booking Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span>Booking Rate</span>
                <span className="font-medium">
                  {data.todaysStats.booked_slots} of {data.todaysStats.total_slots} slots booked
                </span>
              </div>
              <Progress 
                value={data.todaysStats.booking_percentage} 
                className="h-3"
              />
              <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                <span>0%</span>
                <span className="font-medium">
                  {data.todaysStats.booking_percentage.toFixed(1)}%
                </span>
                <span>100%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Trends Chart */}
        {data.trends.length > 0 && (
          <TrendsChart 
            data={data.trends} 
            title="30-Day Booking Trends" 
          />
        )}

        {/* Today's Bookings Grid */}
        {data.todaysBookings.length > 0 && (
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-6">
              Today's Bookings
            </h3>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.todaysBookings.slice(0, 6).map((booking) => (
                <BookingCard key={booking.id} booking={booking} />
              ))}
            </div>
            {data.todaysBookings.length > 6 && (
              <div className="mt-6 text-center">
                <Button variant="outline">
                  View All {data.todaysBookings.length} Bookings
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Recent Activity Table */}
        <BookingTable 
          bookings={data.recentBookings} 
          title="Recent Booking Activity"
        />

        {/* Empty State */}
        {data.todaysBookings.length === 0 && data.recentBookings.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <Activity className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No booking data available
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Start by running a manual scrape or check your scraper configuration.
              </p>
              <Button onClick={triggerManualScrape}>
                <Activity className="mr-2 h-4 w-4" />
                Run Manual Scrape
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}