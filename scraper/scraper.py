import asyncio
import logging
from playwright.async_api import async_playwright
from typing import List, Dict
from datetime import datetime

logger = logging.getLogger(__name__)

class BookeoScraper:
    def __init__(self):
        self.browser = None
        self.playwright = None
    
    async def initialize(self):
        """Initialize Playwright browser"""
        self.playwright = await async_playwright().start()
        self.browser = await self.playwright.chromium.launch(
            headless=True,
            args=['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
        )
        logger.info("Browser initialized")
    
    async def scrape_site(self, url: str, business_name: str) -> List[Dict]:
        """Scrape a single Bookeo site"""
        if not self.browser:
            await self.initialize()
        
        page = await self.browser.new_page()
        bookings = []
        
        try:
            logger.info(f"Loading page: {url}")
            await page.goto(url, wait_until='networkidle', timeout=30000)
            
            # Wait for Bookeo widget
            await page.wait_for_selector(
                '.bookeo-widget, .bookeo-calendar, [data-bookeo], .time-slot',
                timeout=15000
            )
            
            # Extract room information
            rooms = await self._extract_rooms(page)
            if not rooms:
                rooms = ['Main Room']  # Default fallback
            
            # Extract time slots
            time_slots = await self._extract_time_slots(page)
            
            # Process bookings
            current_date = datetime.now().strftime('%Y-%m-%d')
            timestamp = datetime.utcnow().isoformat()
            
            for i, slot in enumerate(time_slots):
                room_name = rooms[i % len(rooms)] if rooms else 'Main Room'
                
                booking = {
                    'id': f"{business_name}_{room_name}_{slot['time']}_{current_date}".replace(' ', '_'),
                    'business_name': business_name,
                    'room_name': room_name,
                    'time_slot': slot['time'],
                    'status': slot['status'],
                    'date': current_date,
                    'scraped_at': timestamp,
                    'url': url
                }
                bookings.append(booking)
            
            logger.info(f"Extracted {len(bookings)} bookings from {business_name}")
            
        except Exception as e:
            logger.error(f"Error scraping {url}: {str(e)}")
        finally:
            await page.close()
        
        return bookings
    
    async def _extract_rooms(self, page) -> List[str]:
        """Extract room names from the page"""
        try:
            # Try multiple selectors for room names
            selectors = [
                '.bookeo-room-name',
                '.room-name', 
                '[data-room-name]',
                '.bookeo-category-name',
                'h3, h4, h5'  # Fallback to headers
            ]
            
            for selector in selectors:
                rooms = await page.query_selector_all(selector)
                if rooms:
                    room_names = []
                    for room in rooms:
                        text = await room.text_content()
                        if text and text.strip():
                            room_names.append(text.strip())
                    
                    if room_names:
                        return room_names
            
            return []
            
        except Exception as e:
            logger.error(f"Error extracting rooms: {str(e)}")
            return []
    
    async def _extract_time_slots(self, page) -> List[Dict]:
        """Extract time slots and their availability status"""
        try:
            slots = []
            
            # Common Bookeo time slot selectors
            time_selectors = [
                '.bookeo-time-slot',
                '.time-slot',
                '.bookeo-available-time',
                '.available-time',
                '[data-time]'
            ]
            
            for selector in time_selectors:
                elements = await page.query_selector_all(selector)
                if elements:
                    for element in elements:
                        text = await element.text_content()
                        classes = await element.get_attribute('class') or ''
                        
                        # Extract time from text
                        import re
                        time_match = re.search(r'(\d{1,2}:\d{2}(?:\s*[AP]M)?)', text or '', re.IGNORECASE)
                        
                        if time_match:
                            time_str = time_match.group(1)
                            
                            # Determine status based on classes
                            if 'booked' in classes or 'unavailable' in classes:
                                status = 'booked'
                            elif 'available' in classes or not ('booked' in classes):
                                status = 'available'
                            else:
                                status = 'unknown'
                            
                            slots.append({
                                'time': time_str,
                                'status': status
                            })
                    
                    if slots:
                        break  # Found slots, no need to try other selectors
            
            return slots
            
        except Exception as e:
            logger.error(f"Error extracting time slots: {str(e)}")
            return []
    
    async def close(self):
        """Clean up browser resources"""
        if self.browser:
            await self.browser.close()
        if self.playwright:
            await self.playwright.stop()
        logger.info("Browser closed")