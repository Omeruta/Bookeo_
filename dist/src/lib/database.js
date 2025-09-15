// src/lib/database.ts
import dotenv from 'dotenv';
// ✅ Explicitly load .env.local so that running with `node` works
dotenv.config({ path: '.env.local' });
import { createClient } from '@supabase/supabase-js';
// Load environment variables safely
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceKey) {
    throw new Error('Missing Supabase environment variables. Please check .env.local for NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY');
}
// Client for read operations
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
// Client for write/admin operations
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
export class BookingDatabase {
    async saveBookings(bookings) {
        if (bookings.length === 0) {
            return { success: true, count: 0 };
        }
        try {
            const { data, error } = await supabaseAdmin
                .from('bookings')
                .upsert(bookings, {
                onConflict: 'id',
                ignoreDuplicates: false
            });
            if (error) {
                console.error('Database error:', error);
                return { success: false, count: 0 };
            }
            console.log(`Saved ${bookings.length} bookings to database`);
            return { success: true, count: bookings.length };
        }
        catch (error) {
            console.error('Unexpected error saving bookings:', error);
            return { success: false, count: 0 };
        }
    }
    async getTodaysBookings() {
        const today = new Date().toISOString().split('T')[0];
        const { data, error } = await supabase
            .from('bookings')
            .select('*')
            .eq('date', today)
            .order('time_slot', { ascending: true });
        if (error) {
            console.error("Error fetching today's bookings:", error);
            return [];
        }
        return data || [];
    }
    async getBookingStats(days = 7) {
        const { data, error } = await supabase
            .from('daily_booking_stats')
            .select('*')
            .gte('date', new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().split('T')[0])
            .order('date', { ascending: false });
        if (error) {
            console.error('Error fetching booking stats:', error);
            return [];
        }
        return data || [];
    }
    async getTrendData(days = 30) {
        const { data, error } = await supabase
            .from('daily_booking_stats')
            .select('date, booking_percentage, booked_slots')
            .gte('date', new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().split('T')[0])
            .order('date', { ascending: true });
        if (error) {
            console.error('Error fetching trend data:', error);
            return [];
        }
        return ((data === null || data === void 0 ? void 0 : data.map(row => ({
            date: row.date,
            booking_percentage: row.booking_percentage,
            total_bookings: row.booked_slots
        }))) || []);
    }
    async cleanupOldData(daysToKeep = 90) {
        const cutoffDate = new Date(Date.now() - daysToKeep * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        const { data, error } = await supabaseAdmin
            .from('bookings')
            .delete()
            .lt('date', cutoffDate);
        if (error) {
            console.error('Error cleaning up old data:', error);
            return 0;
        }
        return Array.isArray(data) ? data.length : 0;
    }
}
// Export singleton instance
export const bookingDB = new BookingDatabase();
