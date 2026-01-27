# Feature Flag Guide

## Current Mode: Expo Go Compatible

The app is currently configured to run in **Expo Go** on your phone without requiring a development build.

### What's Enabled:
✅ Home screen UI  
✅ Sample book reading (with mock content)  
✅ Navigation and animations  
✅ 6-second auto-hide timer  
✅ Haptic feedback  
✅ All visual design elements  

### What's Disabled:
❌ PDF file import  
❌ PDF thumbnail generation  
❌ PDF text extraction  
❌ High-fidelity PDF viewing (bold/italics)  

---

## How to Enable Full PDF Features

### Step 1: Update the Config
Open `config.ts` and change:
```typescript
export const ENABLE_NATIVE_FEATURES = true;
```

### Step 2: Build with EAS
Run this command:
```bash
eas build --profile development --platform ios
```

### Step 3: Install on Device
Once the build completes, install the custom development build on your iPhone using the download link from EAS.

---

## Quick Toggle Reference

| Mode | ENABLE_NATIVE_FEATURES | Where to Test | PDF Features |
|------|----------------------|---------------|--------------|
| **Expo Go** | `false` | iPhone with Expo Go app | ❌ Disabled |
| **Dev Build** | `true` | iPhone with custom build OR Simulator | ✅ Enabled |

---

## Testing on Your Phone Right Now

1. Open Expo Go on your iPhone
2. Scan the QR code from your terminal
3. The app will work perfectly for UI/UX testing
4. Tapping the + button will show a friendly message about the disabled feature

**You can continue coding and see changes instantly!** 🚀
