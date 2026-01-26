# Mobile App Home page

## 1. Project Metadata
- **Target Platform:** React Native (iOS/Android)
- **Design Source:** Figma
- **Layout System:** Flexbox
- **Rendering Strategy:** Absolute positioning for UI overlays (FAB & Nav Bar)

---

## 2. Global Design Tokens
### Colors & Theme
- **Screen Background:** `#F2F2F2` (Soft Gray)
- **Primary Text:** `#1B1B1B` (Black)
- **Secondary Text:** `#8A8A8E` (Gray)
- **Nav Icon/Text:** `#171717`
- **Active Tab Background:** `#E5E5E5` (Light Gray)

### Typography (SF Pro Family)
- **Heading 1:** SF Pro Display Bold, 34pt, LineHeight: 40, LetterSpacing: -0.5
- **Heading 2:** SF Pro Display Bold, 26pt
- **Sub-headline:** SF Pro Display SemiBold, 22pt, LetterSpacing: -0.28, LineHeight: 28.5
- **Label/Small:** SF Pro Text SemiBold, 11pt - 13pt
- **Rounded:** SF Pro Rounded (Used for "All Books" button)

---

## 3. Header Section Spec
- **Container:** `flex-direction: row`, `justify-content: space-between`, `align-items: center`, `padding-horizontal: 20px`
- **Left Column:**
  - "Welcome back," -> `size: 18pt`, `weight: medium`, `color: #8A8A8E`
  - "Maxwell" -> `size: 34pt`, `weight: bold`, `color: #1B1B1B`, `margin-top: -4px`
- **Right Column (Streak Badge):**
  - **Structure:** `2-layer SVG Circle`
  - **Active Stroke:** `LinearGradient(#FF7B00, #FF4B00)`, `width: 3px`
  - **Inactive Track:** `#C2C1BE`
  - **Outline:** `0.5px white stroke` around the container
  - **Text:** "6 Days" centered, `size: 10pt`, `weight: Bold`
- **Profile Image:** `44x44px`, `border-radius: 22px`

---

## 4. Dual Feature Grid
- **Container:** `flex-direction: row`, `gap: 5px`, `padding-horizontal: 20px`
- **Common Card Specs:** `height: 150px`, `flex: 1`, `border-radius: 20px`, `padding: 12px`, `justify-content: flex-end`

### Blue Card (Flashcards)
- **Gradient:** `LinearGradient(#21C6FE, #1971EF)`
- **Border:** `5px solid #FFFFFF`
- **Sub-label:** "TURN YOUR NOTES", `#BBFBFB`, `11pt`, `SF Pro Text SemiBold`
- **Main Label:** "Into FlashCards.", `#FFFFFF`, `15pt`, `SF Pro Condensed SemiBold`

### Red Card (Simplify)
- **Gradient:** `LinearGradient(#B30000, #6E0404)`
- **Sub-label:** "SIMPLIFY HARD TOPICS", `#FFD0D0`, `11pt`, `SF Pro Text SemiBold`
- **Main Label:** "Instantly.", `#FFFFFF`, `15pt`, `SF Pro Condensed SemiBold`

---

## 5. Audio Lab Banner
- **Container:** - **Gradient:** `LinearGradient(#353A5A, #1F2138)`
  - **Border:** `5px solid #FFFFFF`
  - **Styling:** `border-radius: 20px`, `padding: 16px`, `margin-horizontal: 20px`
- **Top Row:** - "Audio Lab" -> `#C0C6EA`, `13pt`, `SF Pro Text SemiBold`
  - **Icon:** Wave-form SVG, `24x24px`
- **Headline (Masked Gradient):**
  - **Text:** "Continue Studying on the Go with Podcast Mode"
  - **Gradient:** `LinearGradient(#9CC0FE, #878BEE)`
  - **Specs:** `size: 22pt`, `weight: SemiBold`, `LineHeight: 28.5`, `LetterSpacing: -0.28`
- **Podcast Button:**
  - **Background:** `LinearGradient(#6577A5, #5C629C)`
  - **Specs:** `height: 36px`, `border-radius: 40px`, `align-items: center`, `justify-content: center`
  - **Content:** Row (Headphones Icon + "Start Podcast" `#FFFFFF`, `15pt`)

---

## 6. Library & FAB
- **Header:** Row with "Your Library" (Left) and "All Books ->" (Right)
  - **Arrow Icon:** `14x14px` Circle, `#1B1B1B`, white arrow inside, `5px` from text
- **Scrollview:** Horizontal, `gap: 20px`
- **Book Item:** - **Cover:** `155x231px`, `border-radius: 4px`, `elevation: 4`
  - **Title:** `SF Pro SemiBold`, `14pt`, `align: center`, `margin-top: 10px`
- **Floating Action Button (FAB):**
  - **Position:** `absolute`, `bottom: 110px`, `right: 20px`
  - **Style:** `64x64px` White Circle, Blue `+` icon, `shadowOpacity: 0.3`, `shadowRadius: 15`

---

## 7. Floating Navigation Dock
- **Position:** `absolute`, `bottom: 40px`, `width: 90%`, `align-self: center`
- **Container:** Pill-shape, `#FFFFFF`, `padding: 5px`, `shadowOpacity: 0.1`, `elevation: 10`
- **Individual Item Layout:** `width: 81.43px`, `height: 54px`, `justify-content: center`
- **Home (Active State):**
  - **Background:** `#E5E5E5`, `width: 82px`, `height: 55px`, `border-radius: 25px`
  - **Icon:** `24x24px`, `#171717`
  - **Text:** "Home", `11pt`, `#171717`, `margin-top: 3px`