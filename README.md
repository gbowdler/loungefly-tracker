# LoungeFly Tracker - Phase 1

A Progressive Web App (PWA) for tracking LoungeFly bags, prices, and discount codes.

## Features

### ✅ Implemented in Phase 1

- **Bag Wishlist Management**
  - Add/edit/delete bags
  - Track bag details (name, image, product URL, price, retailer, tags)
  - **Auto-fetch product images** from URLs
  - Search and filter bags
  - Visual price indicators (up/down/same)

- **Price Tracking**
  - Manual price updates
  - Price history with charts
  - Track price drops
  - Initial vs current price comparison

- **Discount Codes**
  - Add/edit/delete codes
  - Track expiry dates
  - Mark codes as verified
  - One-click copy to clipboard
  - Group by retailer

- **Dashboard**
  - Total bags tracked
  - Average price statistics
  - Biggest price drop
  - Recently added bags
  - Price drops overview
  - Active codes preview

- **PWA Features**
  - Install to home screen
  - Offline functionality
  - Mobile-optimized design
  - Local data storage (IndexedDB)

- **Data Management**
  - Export data as JSON
  - Import data from backup
  - Clear all data

## NEW: Auto Image Fetching

When adding a bag, you can now automatically fetch the product image:

1. **Enter the Product URL** first (e.g., https://www.loungefly.com/products/...)
2. **Click the "📷 Fetch" button** next to the Image URL field
3. The app will:
   - Access the product page through a CORS proxy
   - Extract the main product image from meta tags
   - Automatically fill in the Image URL field

### How it works:
- Uses Open Graph (og:image) meta tags
- Falls back to Twitter card images
- Searches for product schema images
- Works with most major retailers

### Supported Retailers:
- LoungeFly official site
- Disney Store
- Hot Topic
- BoxLunch
- Amazon
- Most e-commerce sites with proper meta tags

### Troubleshooting:
- If image fetching fails, enter the image URL manually
- Some sites may block automated access
- Ensure you have an active internet connection
- Try copying the image URL directly from the product page

## Installation

1. Open `index.html` in a modern web browser
2. On mobile, tap the "Install" button or use "Add to Home Screen"
3. The app will work offline after installation

## Usage

### Adding a Bag with Auto Image Fetch

1. Go to the **Wishlist** tab
2. Click **+ Add**
3. Fill in:
   - Bag Name
   - **Product URL** (paste the full URL from the retailer)
   - Click **📷 Fetch** to auto-grab the image
   - Or manually enter Image URL
   - Price
   - Retailer
   - Tags (optional)
4. Click **Save Bag**

### Updating Prices

1. Find your bag in the wishlist
2. Click **💰 Update**
3. Enter the new price
4. Price history is automatically tracked

### Viewing Price History

1. Click **📊 History** on any bag card
2. View a chart of all price changes over time

### Managing Discount Codes

1. Go to the **Codes** tab
2. Click **+ Add**
3. Fill in code details
4. Click **Copy** to use the code while shopping

### Exporting Your Data

1. Go to **Settings** tab
2. Click **Export Data**
3. Save the JSON file as backup

## Technical Details

### Technologies Used
- Vanilla JavaScript
- Dexie.js (IndexedDB wrapper)
- Chart.js (price history graphs)
- Tailwind CSS (styling)
- CORS Proxy (allorigins.win) for image fetching

### Data Storage
- All data is stored locally in your browser using IndexedDB
- Data persists between sessions
- No server required
- Your data never leaves your device (except when fetching images)

### Image Fetching
The app uses a CORS proxy (https://api.allorigins.win) to fetch product pages and extract images. This is a free service, but there may be rate limits. The image URLs are extracted from:
1. Open Graph meta tags (og:image)
2. Twitter card meta tags (twitter:image)
3. JSON-LD product schema
4. Main content images

## Coming in Phase 2

- Backend API for automatic price scraping
- Push notifications for price drops
- Automatic discount code discovery
- New release alerts
- Multi-device sync (optional cloud storage)

## Browser Compatibility

- Chrome/Edge (recommended)
- Safari (iOS 11.3+)
- Firefox
- Any modern browser with PWA support

## Privacy

- All data is stored locally on your device
- No analytics or tracking
- Image fetching goes through a public CORS proxy
- Product URLs are sent to the proxy only when you click "Fetch"

## License

Personal use project - feel free to customize!

---

Made with ❤️ for LoungeFly collectors
