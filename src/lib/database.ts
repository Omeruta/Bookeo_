// src/lib/database.ts
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { createClient } from '@supabase/supabase-js';
import { Booking, BookingStats, TrendData } from '../types/booking';

// --- Environment Variables ---
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceKey) {
  throw new Error(
    ' Missing Supabase environment variables. Ensure .env.local contains: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY'
  );
}

// --- Supabase Clients ---
export const supabase = createClient(supabaseUrl, supabaseAnonKey); // Read client
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey); // Write/Admin client

export class BookingDatabase {
  /** Insert or update bookings (id conflict resolution) */
  async saveBookings(bookings: Booking[]): Promise<{ success: boolean; count: number }> {
    if (!bookings.length) return { success: true, count: 0 };

    try {
      const { error } = await supabaseAdmin
        .from('bookings')
        .upsert(bookings, { onConflict: 'id', ignoreDuplicates: false });

      if (error) {
        console.error(' Database error:', error);
        return { success: false, count: 0 };
      }

      console.log(` Saved ${bookings.length} bookings to database`);
      return { success: true, count: bookings.length };
    } catch (err) {
      console.error(' Unexpected error saving bookings:', err);
      return { success: false, count: 0 };
    }
  }

  /** Get today's bookings */
  async getTodaysBookings(): Promise<Booking[]> {
    const today = new Date().toISOString().split('T')[0];

    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('date', today)
      .order('time_slot', { ascending: true });

    if (error) {
      console.error(" Error fetching today's bookings:", error);
      return [];
    }
    return data || [];
  }

  /** Get aggregated stats for N days (default: 7) */
  async getBookingStats(days = 7): Promise<BookingStats[]> {
    const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];

    const { data, error } = await supabase
      .from('daily_booking_stats')
      .select('*')
      .gte('date', cutoffDate)
      .order('date', { ascending: false });

    if (error) {
      console.error(' Error fetching booking stats:', error);
      return [];
    }
    return data || [];
  }

  /** Get trend data for charting (default: 30 days) */
  async getTrendData(days = 30): Promise<TrendData[]> {
    const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];

    const { data, error } = await supabase
      .from('daily_booking_stats')
      .select('date, booking_percentage, booked_slots')
      .gte('date', cutoffDate)
      .order('date', { ascending: true });

    if (error) {
      console.error(' Error fetching trend data:', error);
      return [];
    }

    return (
      data?.map(row => ({
        date: row.date,
        booking_percentage: row.booking_percentage,
        total_bookings: row.booked_slots
      })) || []
    );
  }

  /** Cleanup old booking data older than N days (default: 90) */
  async cleanupOldData(daysToKeep = 90): Promise<number> {
    const cutoffDate = new Date(Date.now() - daysToKeep * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];

    const { data, error } = await supabaseAdmin
      .from('bookings')
      .delete()
      .lt('date', cutoffDate);

    if (error) {
      console.error(' Error cleaning up old data:', error);
      return 0;
    }

    // Explicitly type data as any[] to avoid TS error on .length
    const deletedRows = data as any[] | null;
    return deletedRows && Array.isArray(deletedRows) ? deletedRows.length : 0;
  }

  /** Get all bookings (limit defaults to 1000) */
  async getAllBookings(limit = 1000): Promise<Booking[]> {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('scraped_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error(' Error fetching all bookings:', error);
      return [];
    }
    return data || [];
  }

  /** Get distinct business names from bookings */
  async getBusinessNames(): Promise<string[]> {
    const { data, error } = await supabase
      .from('bookings')
      .select('business_name', { distinct: true });

    if (error) {
      console.error('Error fetching business names:', error);
      return [];
    }
    return data?.map((row: { business_name: string }) => row.business_name) || [];
  }

  /** Get bookings for a specific business within N days */
  async getBookingsByBusiness(businessName: string, days = 7): Promise<Booking[]> {
    const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];

    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('business_name', businessName)
      .gte('date', cutoffDate)
      .order('date', { ascending: false });

    if (error) {
      console.error(` Error fetching bookings for ${businessName}:`, error);
      return [];
    }
    return data || [];
  }
}

// Singleton instance
export const bookingDB = new BookingDatabase();
