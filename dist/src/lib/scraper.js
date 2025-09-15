import { chromium } from 'playwright';
export class BookeoScraper {
    constructor() {
        this.browser = null;
    }
    async initialize() {
        this.browser = await chromium.launch({
            headless: false, // 👈 See the browser for debugging
            slowMo: 50, // 👈 Adds a small delay to watch interactions
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
    }
    async scrapeBookeoSite(url, businessName) {
        if (!this.browser) {
            await this.initialize();
        }
        const page = await this.browser.newPage();
        const bookings = [];
        try {
            console.log(`Scraping: ${url}`);
            await page.goto(url, { waitUntil: 'networkidle' });
            // ✅ Debug: confirm Bookeo widget loads
            await page.waitForSelector('.bookeo-widget, .bookeo-calendar, [data-bookeo]', { timeout: 30000 });
            console.log("✅ Bookeo widget loaded!");
            // ✅ Debug: dump first 500 chars of HTML
            const html = await page.content();
            console.log("🔎 Page HTML snippet:", html.slice(0, 500));
            // ✅ Debug: check for potential time slot and room elements BEFORE extraction
            const slotElements = await page.$$('.bookeo-time-slot, .time-slot, .bookeo-available-time');
            console.log(`🔎 Found ${slotElements.length} potential time slot elements`);
            const roomElements = await page.$$('.bookeo-room, .room-name, [data-room]');
            console.log(`🔎 Found ${roomElements.length} potential room elements`);
            // OPTIONAL: Handle cookie popups
            const cookieButton = await page.$('button:has-text("Accept")');
            if (cookieButton) {
                console.log("🍪 Found cookie popup, accepting...");
                await cookieButton.click();
            }
            // Actual data extraction
            const timeSlots = await page.$$eval('.bookeo-time-slot, .time-slot, .bookeo-available-time', (elements) => {
                return elements.map(el => {
                    var _a;
                    return ({
                        text: ((_a = el.textContent) === null || _a === void 0 ? void 0 : _a.trim()) || '',
                        className: el.className,
                        isAvailable: !el.classList.contains('booked') && !el.classList.contains('unavailable')
                    });
                });
            });
            const rooms = await page.$$eval('.bookeo-room, .room-name, [data-room]', (elements) => {
                return elements.map(el => { var _a; return ((_a = el.textContent) === null || _a === void 0 ? void 0 : _a.trim()) || ''; });
            });
            // Extract booking data
            for (const slot of timeSlots) {
                const timeMatch = slot.text.match(/(\d{1,2}:\d{2}(?:\s*[AP]M)?)/i);
                if (timeMatch) {
                    bookings.push({
                        id: `${businessName}_${timeMatch[1]}_${new Date().toISOString().split('T')[0]}`,
                        business_name: businessName,
                        room_name: rooms[0] || 'Main Room',
                        time_slot: timeMatch[1],
                        status: slot.isAvailable ? 'available' : 'booked',
                        date: new Date().toISOString().split('T')[0],
                        scraped_at: new Date().toISOString(),
                        url: url
                    });
                }
            }
            console.log(`✅ Found ${bookings.length} bookings for ${businessName}`);
        }
        catch (error) {
            console.error(`❌ Error scraping ${url}:`, error);
        }
        finally {
            await page.close();
        }
        return bookings;
    }
    async close() {
        if (this.browser) {
            await this.browser.close();
        }
    }
}
// Test function for local development
export async function testScraper() {
    const scraper = new BookeoScraper();
    const testSites = [
        { url: 'https://www.bookeo.com/tours/demos/?demo=escape-room', name: 'Bookeo Escape Room Demo' }
    ];
    for (const site of testSites) {
        const bookings = await scraper.scrapeBookeoSite(site.url, site.name);
        console.log('📦 Sample bookings:', JSON.stringify(bookings, null, 2));
    }
    await scraper.close();
}
