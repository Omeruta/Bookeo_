import { NextResponse } from 'next/server';
import { BookeoScraper } from '@/lib/scraper';
import { bookingDB } from '@/lib/database';

export async function POST() {
  try {
    const scraper = new BookeoScraper();
    
    // Test sites - replace with actual Bookeo URLs
    const testSites = [
      { url: 'https://example1.bookeo.com', name: 'Mystery Escape Room' },
      { url: 'https://example2.bookeo.com', name: 'Adventure Quest' }
    ];

    let totalBookings = 0;
    const results = [];

    for (const site of testSites) {
      try {
        const bookings = await scraper.scrapeBookeoSite(site.url, site.name);
        if (bookings.length > 0) {
          const saveResult = await bookingDB.saveBookings(bookings);
          totalBookings += saveResult.count;
          results.push({
            site: site.name,
            bookings_found: bookings.length,
            saved: saveResult.success
          });
        }
      } catch (error) {
        console.error(`Error scraping ${site.name}:`, error);
        results.push({
          site: site.name,
          bookings_found: 0,
          saved: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    await scraper.close();

    return NextResponse.json({
      success: true,
      total_bookings: totalBookings,
      sites_scraped: results.length,
      results: results,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Scrape API Error:', error);
    return NextResponse.json(
      { success: false, error: 'Scraping failed' },
      { status: 500 }
    );
  }
}