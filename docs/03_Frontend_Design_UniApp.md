# 03. Frontend Design Specifications (UniApp)

## 1. Project Structure (Vue 3 / TypeScript)
```
/src
  /pages
    /index (Home/Dashboard)
    /camera (Scanner)
    /detail (Article Reader)
    /profile
    /auth
  /components
    /ArticleCard.vue
    /FabButton.vue
    /ChatInterface.vue
  /static (Images)
  /uni_modules (uView / Native Plugins)
  /store (Pinia state management)
  /services (API Client)
```

## 2. UI/UX Key Interactions

### A. Home Dashboard
*   **Layout:** Masonry Grid (Waterfalls flow) using `uni-grid` or CSS columns. Social media screenshots differ in aspect ratio; masonry fits best.
*   **Pull to Refresh:** Standard sync.
*   **Skeleton Loading:** Essential for the "Processing" state.

### B. The "Magic" Button (Scanner)
*   **Location:** Center of Bottom Tab Bar (Floating).
*   **Action:** Bottom Sheet pops up with options:
    1.  "Camera"
    2.  "Gallery"
    3.  "Paste Link"
    4.  "Import from WeChat" (Mini Program specific)

### C. Article Reader (The Consumption View)
*   **Hybrid View:**
    *   Top: The original screenshot (collapsible).
    *   Middle: AI Summary (Card).
    *   Bottom: Parsed Content (Rich Text).
*   **Interaction:** Swipe left/right to navigate between articles.

## 3. UniApp Specific Considerations

### Native App (nvue/vue)
*   **Share Intent (Android/iOS):** Need to use native plugins (like `uni-share-intents`) to listen for `ACTION_SEND` on Android or Share Extensions on iOS.
    *   *Logic:* When App wakes up from a Share Intent, immediately route to `pages/process` and pass the shared image/text.

### WeChat Mini Program
*   **Limitations:** Cannot access global clipboard without user interaction.
*   **Workaround:** Add a "Detect Clipboard" button on the Home page that user *must* click.
*   **Rendering:** Use `mp-html` component to render the complex scraped HTML/Markdown content efficiently.

## 4. Theme & Styling
*   **Design System:** Tailwind CSS (via `mini-program-tailwind` preset) or UnoCSS.
*   **Dark Mode:** Native support via `uni.getSystemInfo`.
*   **Typography:** San Francisco (iOS), Roboto (Android), PingFang SC (CN).

## 5. State Management (Pinia)
*   `authStore`: User token, profile.
*   `articleStore`: List of articles (cached locally via `uni.setStorage`), sync status.
*   `uploadStore`: Queue of images currently being processed.
