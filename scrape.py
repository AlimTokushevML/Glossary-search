import json
import requests
import time
import os
from datetime import datetime

class PexelsBatchScraper:
    def __init__(self, api_key, output_file="met_metadata_cleaned.json"):
        self.api_key = api_key
        self.output_file = output_file
        self.base_url = "https://api.pexels.com/v1/search"
        self.headers = {"Authorization": api_key}
        self.all_metadata = []
        self.load_existing_data()
        
        # Track scraping progress
        self.progress_file = "scraping_progress.json"
        self.load_progress()
    
    def load_existing_data(self):
        """Load existing metadata from file"""
        try:
            with open(self.output_file, 'r', encoding='utf-8') as f:
                self.all_metadata = json.load(f)
                print(f"✅ Loaded {len(self.all_metadata)} existing records")
        except FileNotFoundError:
            print("📝 Starting fresh - no existing file found")
            self.all_metadata = []
    
    def load_progress(self):
        """Load scraping progress (current query, page, etc.)"""
        try:
            with open(self.progress_file, 'r') as f:
                self.progress = json.load(f)
                print(f"📊 Resuming from: Query '{self.progress['current_query']}', Page {self.progress['current_page']}")
        except FileNotFoundError:
            self.progress = {
                "current_query_index": 0,
                "current_query": "",
                "current_page": 1,
                "queries_completed": []
            }
    
    def save_progress(self, query, page, query_index):
        """Save current scraping progress"""
        self.progress = {
            "current_query_index": query_index,
            "current_query": query,
            "current_page": page,
            "queries_completed": self.progress.get("queries_completed", []),
            "last_updated": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "total_scraped": len(self.all_metadata)
        }
        with open(self.progress_file, 'w') as f:
            json.dump(self.progress, f, indent=2)
    
    def save_metadata(self):
        """Save metadata to file"""
        with open(self.output_file, 'w', encoding='utf-8') as f:
            json.dump(self.all_metadata, f, indent=2, ensure_ascii=False)
    
    def scrape_query(self, query, max_images_per_query=5000):
        """Scrape images for a specific query"""
        print(f"\n{'='*70}")
        print(f"🔍 Scraping query: '{query}'")
        print(f"{'='*70}")
        
        page = self.progress.get("current_page", 1) if self.progress.get("current_query") == query else 1
        per_page = 80
        images_from_query = 0
        
        while images_from_query < max_images_per_query:
            print(f"\n📄 Page {page} | Query total: {images_from_query}/{max_images_per_query} | Overall: {len(self.all_metadata)}")
            
            params = {
                "query": query,
                "per_page": per_page,
                "page": page
            }
            
            try:
                response = requests.get(self.base_url, headers=self.headers, params=params)
                response.raise_for_status()
                
                data = response.json()
                photos = data.get("photos", [])
                
                if not photos:
                    print(f"  ⚠️  No more photos for '{query}'. Moving to next query.")
                    break
                
                print(f"  ✓ Received {len(photos)} photos")
                
                # Process each photo
                new_count = 0
                for photo in photos:
                    image_url = photo.get("src", {}).get("original", "")
                    
                    # Skip duplicates
                    if any(m["image_url"] == image_url for m in self.all_metadata):
                        continue
                    
                    metadata_entry = {
                        "image_url": image_url,
                        "metadata": {
                            "author": photo.get("photographer", "Unknown"),
                            "date": "",
                            "description": photo.get("alt", ""),
                            "id": image_url,
                            "image_url": image_url,
                            "name": photo.get("alt", f"Photo by {photo.get('photographer', 'Unknown')}"),
                            "source_url": photo.get("url", "")
                        }
                    }
                    
                    self.all_metadata.append(metadata_entry)
                    new_count += 1
                    images_from_query += 1
                    
                    if images_from_query >= max_images_per_query:
                        break
                
                print(f"  ✓ Added {new_count} new images (Total: {len(self.all_metadata)})")
                
                # Save every 100 images
                if len(self.all_metadata) % 100 == 0:
                    self.save_metadata()
                    print(f"  💾 Checkpoint saved!")
                
                page += 1
                time.sleep(0.8)  # Rate limiting
                
            except requests.exceptions.HTTPError as e:
                if e.response.status_code == 429:
                    print("  ⚠️  Rate limit hit. Waiting 60 seconds...")
                    time.sleep(60)
                    continue
                elif e.response.status_code == 403:
                    print("  ❌ API key issue. Check your key.")
                    return False
                else:
                    print(f"  ❌ HTTP Error: {e}")
                    return False
            except Exception as e:
                print(f"  ❌ Error: {e}")
                return False
        
        return True
    
    def scrape_batch(self, queries, target_total=100000):
        """Scrape multiple queries to reach target"""
        print("\n" + "="*70)
        print("🎨 PEXELS BATCH SCRAPER - 100K+ IMAGES")
        print("="*70)
        print(f"🎯 Target: {target_total:,} images")
        print(f"📝 Current: {len(self.all_metadata):,} images")
        print(f"🔍 Queries: {len(queries)}")
        print("="*70)
        
        start_index = self.progress.get("current_query_index", 0)
        
        try:
            for i, query in enumerate(queries[start_index:], start=start_index):
                if len(self.all_metadata) >= target_total:
                    print(f"\n🎉 Target reached! {len(self.all_metadata):,} images collected.")
                    break
                
                print(f"\n📊 Query {i+1}/{len(queries)}: '{query}'")
                print(f"   Progress: {len(self.all_metadata):,}/{target_total:,} ({len(self.all_metadata)/target_total*100:.1f}%)")
                
                # Calculate how many images to get from this query
                remaining = target_total - len(self.all_metadata)
                images_needed = min(5000, remaining)  # Max 5000 per query
                
                success = self.scrape_query(query, max_images_per_query=images_needed)
                
                if not success:
                    print(f"  ⚠️  Stopping due to error")
                    break
                
                # Save progress
                self.save_progress(query, 1, i + 1)
                self.save_metadata()
                
                # Mark query as completed
                if query not in self.progress.get("queries_completed", []):
                    self.progress["queries_completed"].append(query)
                
                print(f"\n  ✅ Query completed. Total: {len(self.all_metadata):,} images")
                
                # Rest between queries
                if i < len(queries) - 1:
                    print(f"  ⏸️  Resting 5 seconds before next query...")
                    time.sleep(5)
        
        except KeyboardInterrupt:
            print("\n\n⏸️  Interrupted by user. Progress saved!")
        except Exception as e:
            print(f"\n❌ Error: {e}")
            import traceback
            traceback.print_exc()
        finally:
            self.save_metadata()
            self.save_progress(queries[start_index] if start_index < len(queries) else "", 1, start_index)
            
            print(f"\n{'='*70}")
            print(f"📊 FINAL SUMMARY")
            print(f"{'='*70}")
            print(f"✅ Total images scraped: {len(self.all_metadata):,}")
            print(f"💾 Saved to: {self.output_file}")
            print(f"📈 Progress: {len(self.all_metadata)/target_total*100:.1f}%")
            print(f"{'='*70}")


if __name__ == "__main__":
    # Your API key
    API_KEY = ""  # Paste your Pexels API key here
    
    if not API_KEY:
        print("="*70)
        print("⚠️  NO API KEY FOUND")
        print("="*70)
        API_KEY = input("\nPaste your Pexels API key: ").strip()
        if not API_KEY:
            print("❌ Cannot continue without API key.")
            exit()
    
    # Multiple search queries to get variety and reach 100K
    SEARCH_QUERIES = [
        "fashion model",
        "vogue fashion",
        "fashion photography",
        "runway fashion",
        "haute couture",
        "fashion editorial",
        "fashion portrait",
        "fashion style",
        "designer fashion",
        "luxury fashion",
        "fashion elegance",
        "modern fashion",
        "fashion beauty",
        "fashion glamour",
        "fashion trends",
        "fashion week",
        "fashion show",
        "fashion magazine",
        "fashion art",
        "fashion black white"
    ]
    
    # Configuration
    OUTPUT_FILE = "met_metadata_cleaned.json"
    TARGET_COUNT = 100000
    
    # Create scraper and run
    scraper = PexelsBatchScraper(API_KEY, OUTPUT_FILE)
    scraper.scrape_batch(SEARCH_QUERIES, target_total=TARGET_COUNT)
    
    print("\n✨ Scraping complete! You can run this script again anytime to continue.")