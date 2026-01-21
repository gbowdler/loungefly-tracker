# Testing the Auto Image Fetch Feature

## Quick Start Test

1. **Open the app** in your browser (open index.html)
2. **Go to Wishlist tab** (click the 👜 icon at bottom)
3. **Click "+ Add"** button
4. **Enter a Product URL**, for example:
   - `https://www.loungefly.com/products/loungefly-disney-minnie-mouse-purple-checkered-crossbody-bag`
   - `https://www.hottopic.com/product/loungefly-disney-mini-backpack/`
   - Any LoungeFly product page from major retailers

5. **Click the "📷 Fetch" button** next to Image URL field
6. **Wait 2-3 seconds** - you'll see a ⏳ loading indicator
7. **Success!** The Image URL field will be populated automatically

## Test URLs (Copy & Paste These)

### LoungeFly Official
```
https://www.loungefly.com/products/loungefly-disney-minnie-mouse-purple-checkered-crossbody-bag
```

### Hot Topic
```
https://www.hottopic.com/product/loungefly-disney-mini-backpack/
```

### BoxLunch
```
https://www.boxlunch.com/product/loungefly-mini-backpack/
```

## What to Expect

### ✅ Success Case
- Button shows ⏳ briefly
- Image URL field fills automatically
- Toast notification: "Image found and added! 🎉"
- You can now save the bag with the image

### ❌ Error Cases

**No Product URL**
- Toast: "Please enter a product URL first"
- Solution: Add product URL before clicking Fetch

**Image Not Found**
- Toast: "Could not find product image on page"
- Solution: Manually add image URL or try a different product page

**Network Error**
- Toast: "Failed to fetch page"
- Solution: Check internet connection

## How It Works

The image fetcher:
1. Takes your product URL
2. Sends it through a CORS proxy (allorigins.win)
3. Fetches the HTML of the product page
4. Looks for images in this order:
   - Open Graph meta tag (og:image)
   - Twitter card meta tag (twitter:image)
   - JSON-LD schema image
   - Main product images in page content
5. Returns the best quality image URL found

## Manual Override

You can always:
- **Skip the fetch** and paste an image URL directly
- **Edit the fetched URL** if it's not quite right
- **Right-click on a product image** in your browser → "Copy Image Address" → Paste

## Troubleshooting

### Button is Disabled
- Make sure you've entered a Product URL first
- Wait for any previous fetch to complete

### Wrong Image Fetched
- Some pages have multiple product images
- The fetch grabs the "featured" image from meta tags
- Edit the Image URL field manually to change it

### Slow Fetching
- CORS proxy can be slow (2-5 seconds normal)
- Check your internet connection
- Try again - sometimes the proxy is busy

### Sites That May Not Work
- Sites with heavy bot protection (Captcha)
- Sites without proper meta tags
- Very old retailer sites
- Sites requiring login to view products

## Tips for Best Results

1. **Use direct product links**, not category pages
2. **Desktop/mobile URLs both work**
3. **Wait for the fetch to complete** before clicking Save
4. **Keep Product URL field filled** - it's used by the fetcher
5. **Test with known retailers first** (LoungeFly, Hot Topic, BoxLunch)

## Privacy Note

When you click "Fetch":
- The product URL is sent to allorigins.win (a public CORS proxy)
- The proxy fetches the page and returns HTML to your browser
- Your browser extracts the image URL locally
- No personal data is sent or stored
- The image URL is only saved when you click "Save Bag"

---

**Need help?** Check the README.md for more details or manually enter image URLs.
