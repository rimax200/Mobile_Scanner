# Technical Specification: Reader Navigation HUD (v3.1)

## 1. Interaction & State Logic
* **Trigger:** A single tap on the screen toggles the `isMenuVisible` state.
* **Auto-Hide:** After 6 seconds of inactivity, all HUD elements (Back Button, Bottom Modal, and Menu Button) must fade out.
* **Overlay Constraints:** The HUD must span the width of the page, respecting the **20px horizontal padding**.

## 2. Top Navigation (Back Button)
* **Element:** Circular "X" button.
* **Position:** Top-Left, absolute.
* **Background:** `#FFFFFF` with a subtle drop shadow.

## 3. Bottom HUD Modal (The Pill)
* **Dimensions:** Width: `DeviceWidth - 40px`, Height: `89px` (relative to device).
* **Surface Styling:** Color `#FFFFFF`, Stroke `2px` (`#F6F6F6`), Pill Shape.
* **Internal Layout:** 5 buttons (`55x55px`), `13px` radius, separated by `14px` gap.

## 4. Bottom Menu Button (More Options)
* **Visual Style:** Exact match to the Top Back Button (Circular, `#FFFFFF`, subtle shadow).
* **Content:** Horizontal 3 dots (ellipsis) icon, centered.
* **Position:**
    - Vertical: Positioned below the Pill Modal.
    - Horizontal: Aligned to the extreme right end of the row, sharing the same baseline as the Page Number.
* **Functionality:** Non-functional (Static) for this version.

## 5. Feature Action Buttons (The 5 Containers)
* **Dimensions:** `55x55px`, `13px` radius.
* **Outline:** `1px` vertical linear gradient (#F6F6F6 to #E6E6E6).
* **Shadow:** Opacity 5%, Blur 2.49, Y 3.73, X 0, Color: #080808.