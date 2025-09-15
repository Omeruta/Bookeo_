import os
import logging
from typing import List, Dict
from supabase import create_client, Client

logger = logging.getLogger(__name__)

class BookingDatabase:
    def __init__(self):
        url = os.getenv('SUPABASE_URL')
        key = os.getenv('SUPABASE_SERVICE_KEY')
        
        if not url or not key:
            raise ValueError("Missing Supabase credentials in environment variables")
        
        self.supabase: Client = create_client(url, key)
    
    async def save_bookings(self, bookings: List[Dict]) -> Dict:
        """Save bookings to Supabase with upsert"""
        if not bookings:
            return {'success': True, 'count': 0}
        
        try:
            result = self.supabase.table('bookings').upsert(
                bookings,
                on_conflict='id',
                ignore_duplicates=False
            ).execute()
            
            logger.info(f"Saved {len(bookings)} bookings to database")
            return {'success': True, 'count': len(bookings)}
            
        except Exception as e:
            logger.error(f"Database error: {str(e)}")
            return {'success': False, 'count': 0}