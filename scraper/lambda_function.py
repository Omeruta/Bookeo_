import json
import os
import logging
import asyncio
from datetime import datetime, timedelta
from scraper import BookeoScraper
from database import BookingDatabase

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def lambda_handler(event, context):
    """
    AWS Lambda handler for the booking scraper
    """
    try:
        logger.info("Starting booking scraper Lambda function")
        
        # Run the async scraper
        result = asyncio.run(run_scraper())
        
        return {
            'statusCode': 200,
            'body': json.dumps({
                'message': 'Scraping completed successfully',
                'result': result
            })
        }
        
    except Exception as e:
        logger.error(f"Lambda function error: {str(e)}")
        return {
            'statusCode': 500,
            'body': json.dumps({
                'message': 'Scraping failed',
                'error': str(e)
            })
        }

async def run_scraper():
    """
    Main scraping logic
    """
    scraper = BookeoScraper()
    db = BookingDatabase()
    
    # List of sites to scrape (you'll populate this with real URLs)
    sites = [
        {
            'url': os.getenv('SITE_1_URL', 'https://example1.bookeo.com'),
            'name': os.getenv('SITE_1_NAME', 'Example Escape Room 1')
        },
        {
            'url': os.getenv('SITE_2_URL', 'https://example2.bookeo.com'),
            'name': os.getenv('SITE_2_NAME', 'Example Escape Room 2')
        }
    ]
    
    total_bookings = 0
    successful_sites = 0
    
    try:
        for site in sites:
            try:
                logger.info(f"Scraping {site['name']}: {site['url']}")
                bookings = await scraper.scrape_site(site['url'], site['name'])
                
                if bookings:
                    save_result = await db.save_bookings(bookings)
                    if save_result['success']:
                        total_bookings += save_result['count']
                        successful_sites += 1
                        logger.info(f"Saved {save_result['count']} bookings for {site['name']}")
                    else:
                        logger.error(f"Failed to save bookings for {site['name']}")
                else:
                    logger.warning(f"No bookings found for {site['name']}")
                    
            except Exception as e:
                logger.error(f"Error scraping {site['name']}: {str(e)}")
                continue
                
    finally:
        await scraper.close()
    
    return {
        'total_bookings': total_bookings,
        'successful_sites': successful_sites,
        'total_sites': len(sites),
        'timestamp': datetime.utcnow().isoformat()
    }

# For local testing
if __name__ == "__main__":
    result = lambda_handler({}, {})
    print(json.dumps(result, indent=2))