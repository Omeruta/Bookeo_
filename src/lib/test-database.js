const { bookingDB } = require('../../dist/src/lib/database');

async function testDatabase() {
  console.log('Testing database connection...');
  
  const sampleBooking = {
    id: 'test_booking_' + Date.now(),
    business_name: 'Test Escape Room',
    room_name: 'Mystery Room',
    time_slot: '10:00 AM',
    status: 'available',
    date: new Date().toISOString().split('T')[0],
    scraped_at: new Date().toISOString(),
    url: 'https://test.bookeo.com'
  };
  
  const result = await bookingDB.saveBookings([sampleBooking]);
  console.log('Save result:', result);
  
  const todaysBookings = await bookingDB.getTodaysBookings();
  console.log('Today\'s bookings:', todaysBookings.length);
  
  const stats = await bookingDB.getBookingStats();
  console.log('Stats:', stats);
}

testDatabase().catch(console.error);
