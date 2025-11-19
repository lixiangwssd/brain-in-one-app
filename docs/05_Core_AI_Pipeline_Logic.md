# 05. Core AI Pipeline Logic (The Secret Sauce)

This describes the logic flow for converting a raw screenshot into a structured article.

## Phase 1: Visual Analysis (Gemini Vision)
*   **Input:** Base64 Image.
*   **Prompt:**
    > "Analyze this screenshot. 
    > 1. Is this a social media post or a web article? 
    > 2. Extract the Title perfectly.
    > 3. Extract the Author Name.
    > 4. Extract the visible text content.
    > 5. If a URL bar is visible, extract the URL.
    > 6. Detect the Platform (WeChat/Douyin/RedNote)."
*   **Output (JSON):** `{ title: "...", author: "...", platform: "...", ocr_text: "..." }`

## Phase 2: The "Search Grounding" (Finding the Source)
*If Phase 1 did not find a direct URL (which is common), we must "Find" the article.*

*   **Strategy:** Construct a search query using high-entropy information (unique phrases).
*   **Query Construction:** `site:${platform_domain} "${title}" "${author}"`
    *   *Example:* `site:xiaohongshu.com "Best hiking boots 2024" "OutdoorMike"`
*   **Execution:** Call **Google Custom Search API** or **Serper.dev**.
*   **Result:** Get a list of candidate URLs.

## Phase 3: Validation & Scraping
*   **Validation:** Check if the Candidate URL title matches the Screenshot Title (Fuzzy match > 80%).
*   **Scraping Strategy:**
    *   **Easy (Blogs/News):** Use simple `fetch` + `JSDOM`.
    *   **Hard (SPA/Social):** Use **Puppeteer/Playwright**.
        *   *WeChat:* WeChat article URLs are publicly accessible but expire/rotate. Need clean headers.
        *   *Xiaohongshu:* Very hard to scrape. Fallback -> Use the OCR text from Phase 1 as the "Content" and mark as "Source Link Not Scraped".
*   **Content Parsing:**
    *   Feed the raw HTML to Gemini.
    *   **Prompt:** "Extract the main article body from this HTML. Remove ads, nav bars, and comments. Return Markdown."

## Phase 4: Synthesis & Vectorization
1.  **Final Article Object:** Combine Phase 1 metadata + Phase 3 Content.
2.  **Embeddings:** Send `title + summary + tags` to OpenAI `text-embedding-3-small` or Gemini Embedding model.
3.  **Save:** Store Article and Vector in Postgres.

## Edge Case Handling
1.  **Video Screenshots:** If it's a screenshot of a video (Douyin), we can't scrape "text".
    *   *Action:* Save the screenshot title/OCR. If URL found, try to fetch video metadata (description).
2.  **Private Content (朋友圈):** Cannot be scraped via URL.
    *   *Action:* Rely 100% on OCR text.
