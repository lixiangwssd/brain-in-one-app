# 02. Product Requirements Document (PRD)

## 1. Product Vision
To create the ultimate "Read-it-Later" and "Knowledge Management" tool for the short-video and social media era, where content is trapped in images and proprietary apps.

## 2. User Personas
*   **The Content Creator:** Screenshots trends on Xiaohongshu for inspiration.
*   **The Lifelong Learner:** Saves educational diagrams from LinkedIn/Twitter.
*   **The Shopper:** Screenshots products on Douyin/TikTok to research later.

## 3. Functional Modules

### Module A: Capture (The Input)
1.  **Manual Upload:** Standard file picker.
2.  **Share Extension (App Only):**
    *   User is in WeChat Article -> Click "More" -> Click "SnapBase".
    *   App opens silently or shows a toast "Saved to Queue".
3.  **Clipboard Detection:**
    *   User copies a URL -> Opens SnapBase -> App asks "Do you want to save this link?".

### Module B: Processing (The Black Box)
*   **Status Tracking:** Users must see the status of their capture: `Uploading` -> `Analyzing` -> `Finding Source` -> `Ready`.
*   **Fallback Mode:** If the URL cannot be found, the app must degrade gracefully to **Pure OCR Mode** (saving just the text from the image).

### Module C: Organization (The Knowledge Base)
1.  **Smart Categorization:** AI auto-assigns categories (Tech, Food, Travel).
2.  **Full-Text Search:** Search text *inside* the images and the fetched content.
3.  **Vector Search:** Semantic search (e.g., searching "healthy dinner" finds a screenshot of a salad recipe even if the word "dinner" isn't there).

### Module D: Consumption (The Reading Experience)
1.  **Reader View:** Distraction-free text parsed from the original URL.
2.  **Source Toggle:** Switch between "AI Summary", "Parsed Text", and "Original Screenshot".
3.  **Chat with Notes:** RAG-based chat interface to ask questions about saved content.

## 4. User Stories (MVP)

| Priority | User Story | Acceptance Criteria |
| :--- | :--- | :--- |
| **P0** | As a user, I want to upload a screenshot of a news title. | The app identifies the title and OCRs the text. |
| **P0** | As a user, I want the app to find the original link from that screenshot. | The app searches the title/author and saves the full HTML content. |
| **P1** | As a user, I want to search my saved articles by keyword. | Search results return relevant articles. |
| **P1** | As a user, I want to chat with my knowledge base. | "What articles did I save about React?" returns a summary. |
| **P2** | As a user, I want to organize items into folders. | Custom tags/folders creation. |

## 5. Constraints & Risks
*   **Platform Anti-Scraping:** Xiaohongshu and WeChat have strict anti-bot measures.
    *   *Mitigation:* Use OCR as the primary backup. If scraping fails, save the OCR text and user notes. Don't promise 100% scraping success.
*   **Cost:** GPT/Gemini API costs and Proxy costs.
    *   *Mitigation:* Use cheaper models (Gemini Flash) for initial OCR, only use Pro models for complex reasoning.
