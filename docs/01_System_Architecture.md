# 01. System Architecture Design (系统架构设计)

## 1. High-Level Overview
SnapBase is a cross-platform application designed to bridge the gap between visual information capture (screenshots) and structured knowledge management. The system is composed of a **UniApp Client**, a **Serverless/Microservice Backend**, and an **AI Processing Pipeline**.

## 2. Tech Stack Selection

### A. Frontend (Client)
*   **Framework:** **UniApp** (Vue 3 + TypeScript).
*   **Build Targets:**
    *   **iOS/Android App:** Uses local render (nvue) for high performance; supports native plugins for "Share Intent" (receiving images from other apps).
    *   **WeChat Mini Program:** Optimized for social sharing within the WeChat ecosystem.
*   **UI Library:** uView UI or Uni-UI (tailored for UniApp).

### B. Backend (Server)
*   **Core API Service:** **Node.js (NestJS)** or **Python (FastAPI)**.
    *   *Reasoning:* Python is preferred if we host the scraping logic within the same service. Node.js is preferred if we use extensive heavy I/O handling. **Recommendation: Python FastAPI** to unify the backend logic with AI/Scraping libraries.
*   **Database:** **PostgreSQL** (via Supabase).
    *   **Primary Data:** Users, Articles, Tags.
    *   **Vector Store:** `pgvector` extension for storing text embeddings (enabling semantic search/RAG).
*   **Storage:** AWS S3 or Supabase Storage (for storing original screenshots).

### C. AI & Scraping Engine
*   **LLM:** Google Gemini 2.5 Flash (Cost-effective, multimodal, large context).
*   **OCR:** Gemini Vision or Tesseract (if offline needed, but Gemini is better).
*   **Search Grounding:** Google Custom Search API or Serper.dev (To find URLs from screenshot text).
*   **Scraper:** Playwright or Puppeteer (Headless browser) with residential proxy rotation (to bypass anti-bot on RedNote/Douyin).

## 3. Architecture Diagram

```mermaid
graph TD
    User[User Mobile] -->|Upload Screenshot| UniApp
    UniApp -->|API Request| Gateway[API Gateway / Nginx]
    
    subgraph Backend Services
        Gateway --> Auth[Auth Service]
        Gateway --> Core[Core API Service]
        
        Core --> DB[(PostgreSQL + pgvector)]
        Core --> Storage[Object Storage (S3)]
        
        Core --> TaskQueue[Redis Task Queue]
    end
    
    subgraph AI Worker Pipeline
        TaskQueue --> Worker[Python/Node Worker]
        Worker -->|1. Image Analysis| Gemini[Gemini API]
        Worker -->|2. Search URL| SearchAPI[Google/Bing Search]
        Worker -->|3. Scrape Content| Scraper[Headless Browser]
        Worker -->|4. Structure Data| Gemini
    end
```

## 4. Cross-Platform Strategy

| Feature | Native App (iOS/Android) | WeChat Mini Program |
| :--- | :--- | :--- |
| **Input Method** | System Share Sheet (Share image to SnapBase) | In-App Upload or "Forward to Bot" |
| **Clipboard** | Background monitoring (detect URLs) | Active monitoring (User must open app) |
| **Login** | Apple/Google/Email | WeChat One-click Login |
| **Payment** | App Store IAP | WeChat Pay |

## 5. Security & Privacy
*   **Authentication:** JWT (JSON Web Tokens).
*   **Data Isolation:** Row Level Security (RLS) in PostgreSQL.
*   **Encryption:** HTTPS for all transit; sensitive user notes encrypted at rest.
