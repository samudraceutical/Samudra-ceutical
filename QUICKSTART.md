# 🚀 Quick Start Guide

## Open the Tracking Website

### Option 1: Direct File Access
```bash
# Simply open index.html in your browser
open index.html  # macOS
xdg-open index.html  # Linux
start index.html  # Windows
```

### Option 2: Local Server (Recommended for full functionality)
```bash
# Using Python 3
python3 -m http.server 8000

# Using Python 2
python -m SimpleHTTPServer 8000

# Using Node.js (if you have http-server installed)
npx http-server -p 8000

# Using PHP
php -S localhost:8000
```

Then open: `http://localhost:8000`

## 📝 First Steps

1. **Open the website** in your browser
2. **Click "Request Location Permission"** button
3. **Allow location access** when prompted by your browser
4. **Click "Start Tracking"** to begin monitoring your location
5. **View your location** on the map and in the details section
6. **Check tracking history** to see all recorded positions

## ⚠️ Important Notes

- **HTTPS Required**: Geolocation API requires HTTPS or localhost
- **Permission Required**: You must grant location permission for tracking to work
- **Browser Support**: Use a modern browser (Chrome, Firefox, Safari, Edge)
- **Location Services**: Ensure location services are enabled on your device

## 🎯 Key Features

✅ Real-time location tracking  
✅ Interactive map with markers  
✅ Location history (up to 50 entries)  
✅ Persistent storage (localStorage)  
✅ Responsive design (mobile-friendly)  
✅ Permission state management  

## 📱 Mobile Testing

To test on mobile devices:
1. Start a local server on your computer
2. Find your computer's local IP address
3. Access `http://YOUR_IP:8000` from your mobile browser
4. Grant location permission when prompted

## 🔍 Troubleshooting

**Permission Denied?**
- Check browser location settings
- Use HTTPS or localhost
- Clear browser cache

**Map Not Loading?**
- Check internet connection
- Disable ad blockers
- Refresh the page

**Tracking Not Working?**
- Verify permission is granted
- Enable location services on device
- Check browser console for errors

## 📖 Full Documentation

See `TRACKING_README.md` for complete documentation.

---

**Enjoy tracking with Samudra Ceutical! 🌊**
