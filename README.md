# Scanner App - Home Screen

High-fidelity React Native Home Screen implementation following pixel-perfect specifications.

## Tech Stack

- **Framework**: React Native with Expo
- **Gradients**: `expo-linear-gradient`
- **Masking**: `@react-native-masked-view/masked-view` (Audio Lab gradient text)
- **Icons**: `lucide-react-native`
- **Shadows**: `react-native-shadow-2` (cross-platform consistency)
- **SVG**: `react-native-svg` (Streak Badge)

## Setup & Run on iPhone

### Prerequisites
- Node.js >= 18
- **Expo Go app** installed on your iPhone ([Download from App Store](https://apps.apple.com/app/expo-go/id982107779))

### Installation & Running

```bash
# 1. Install dependencies (already done)
npm install --legacy-peer-deps

# 2. Start Expo development server
npm start
```

### Connect Your iPhone

After running `npm start`, you'll see a QR code in your terminal:

**Option 1: Scan QR Code**
1. Open the **Camera app** on your iPhone
2. Point it at the QR code in the terminal
3. Tap the notification that appears
4. The app will open in Expo Go

**Option 2: Manual Connection**
1. Make sure your iPhone and computer are on the same WiFi network
2. Open **Expo Go** app on your iPhone
3. Tap "Enter URL manually"
4. Type the URL shown in the terminal (e.g., `exp://192.168.x.x:8081`)

### Troubleshooting

**If the QR code doesn't work:**
- Press `s` in the terminal to switch to Expo Go
- Make sure both devices are on the same WiFi network
- Try the manual URL entry method

**If you see connection errors:**
- Restart the Expo server: Press `r` in the terminal
- Shake your iPhone and tap "Reload"

## Implementation Details

### Specifications Adherence
- All measurements, colors, and typography follow `HomePage-spec.md` exactly
- No assumptions made; all values are spec-defined
- Absolute positioning for text overlays at `left: 14, top: 106`
- Consistent 10px hit slop on all touchable elements

### Component Structure
- **Header**: Welcome message, streak badge (SVG circle), profile image
- **Feature Cards**: Hybrid PNG background + absolute-positioned text with native borders
- **Audio Lab**: Masked gradient text using `@react-native-masked-view/masked-view`
- **Library**: Horizontal scroll with book covers
- **FAB**: Positioned at `bottom: 110px, right: 20px`
- **Nav Dock**: Floating pill at `bottom: 40px`

### Assets Used
- `Assets/FlashCards_home.png` - Blue flashcard feature card
- `Assets/SimplifyWidget.png` - Red simplify feature card
- `Assets/Book Cover.png` - Library book covers
- `Assets/profileImage.png` - User profile image
- Icons from Lucide: `Headphones`, `Waveform`, `ArrowRight`, `Home`, `Library`, `Grid3x3`

## Governance

This implementation strictly follows `rules.md`:
- Zero feature creep
- Simple, fast, scalable solutions
- Small, single-responsibility components
- Explicit error handling
- No over-engineering
