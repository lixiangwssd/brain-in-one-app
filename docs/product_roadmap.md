# SnapBase Product Roadmap & Strategy

## 1. Product Positioning & Core Value
**"Turn ephemeral social feeds into permanent personal wisdom."**
SnapBase bridges the gap between passive scrolling (consumption) and active learning (collection & retrieval) by using AI to structure unstructured screenshots from platforms like Xiaohongshu, WeChat, and Douyin.

---

## 2. Feature Enhancements (Phase 2 & 3)

### A. Data Synchronization & Cloud (Critical)
*   **Current State:** `localStorage` (Device only).
*   **Recommendation:** Implement a cloud backend (Supabase or Firebase).
    *   **Cross-Device Sync:** Users need to capture on mobile and read/study on desktop.
    *   **Data Backup:** Prevent data loss if the app is deleted.
    *   **UniApp Specific:** Utilize `uniCloud` if targeting the Chinese market specifically for better Mini Program integration.

### B. "Share to Save" (Native Integration)
*   **Current State:** Manual screenshot -> Open App -> Upload.
*   **Recommendation:**
    *   **System Share Sheet:** Register SnapBase as a target in the iOS/Android Share Sheet. Users can click "Share" on a WeChat article directly to SnapBase.
    *   **Clipboard Monitor:** (App only) Auto-detect social links or images in the clipboard when the app opens.
    *   **Floating Bubble:** (Android/Desktop) A small overlay to quick-save without leaving the social app.

### C. Advanced AI & Content Parsing
*   **Video Content:** For Douyin/TikTok screenshots, use the link to fetch the video transcript (Audio-to-Text) so the *content* of the video is searchable, not just the title.
*   **Vector Search (Embeddings):** Upgrade the current keyword-based Chat to Vector Search (using tools like Pinecone or pgvector). This allows semantic understanding (e.g., searching "healthy breakfast" finds an article about "oatmeal" even if the word "breakfast" isn't used).
*   **Auto-Tagging Hierarchy:** Instead of flat tags, implement hierarchical tags (e.g., `Coding > Frontend > React`).

### D. Knowledge Management Integrations
*   **Export to Notion/Obsidian:** Power users already have a "Second Brain". Allow SnapBase to be the *capture tool* that syncs automatically to a specific Notion database.
*   **PDF/Markdown Export:** Allow users to download their collections for offline reading.

---

## 3. User Interface (UI/UX) Improvements
*   **Pinterest-style Masonry Layout:** For the Dashboard, a staggered grid layout (Pinterest style) often looks better for screenshot-heavy content than a uniform list.
*   **Read Mode:** When viewing an article, offer a "Clean Read" mode that removes all UI distractions and allows changing font size/theme (like Apple Books).
*   **Knowledge Graph:** A visual graph node view showing how different articles connect based on tags and AI-detected similarities.

---

## 4. Monetization Strategy
*   **Freemium Model:**
    *   **Free:** 10 AI captures/day, Local storage only.
    *   **Pro ($X/mo):** Unlimited AI captures, Cloud Sync, Notion Export, GPT-4/Gemini Pro Advanced models.
*   **Token System:** Pay-as-you-go for heavy users if API costs are high.

---

## 5. Technical Architecture (UniApp Specifics)
*   **Hybrid Approach:**
    *   **WeChat Mini Program:** Focus on quick capture and lightweight viewing. Limitations: Cannot easily access clipboard background or other apps' data.
    *   **App (iOS/Android):** The full-featured power tool. Focus on the "Share Intent" and background processing.
*   **Offline First:** Ensure the app works perfectly offline (reading saved articles) and queues new uploads for when connection is restored.

---

## 6. Growth & Virality
*   **Watermarked Sharing:** When a user shares an article summary from SnapBase to social media, generate a beautiful image card with the summary + a "Saved via SnapBase" watermark/QR code.
*   **Public Collections:** Allow users to publish a "Best of Marketing 2024" collection that others can follow or clone.
