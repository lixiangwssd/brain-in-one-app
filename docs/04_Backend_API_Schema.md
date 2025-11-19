# 04. Backend API & Database Schema

## 1. Database Schema (PostgreSQL)

### `users`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `email` | VARCHAR | Unique |
| `auth_provider` | VARCHAR | 'email', 'wechat', 'apple' |
| `created_at` | TIMESTAMP | |

### `articles`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | PK |
| `user_id` | UUID | FK -> users.id |
| `title` | TEXT | Extracted or AI Generated |
| `summary` | TEXT | AI Summary |
| `content_md` | TEXT | Full content in Markdown |
| `original_url` | TEXT | Found URL |
| `source_platform` | VARCHAR | 'WeChat', 'RedNote', 'Web' |
| `status` | ENUM | 'processing', 'completed', 'failed' |
| `embedding` | VECTOR(768) | For Semantic Search (pgvector) |
| `screenshot_path` | TEXT | S3 Path |

### `tags`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | PK |
| `name` | VARCHAR | e.g., 'Recipe', 'React' |

### `article_tags` (Junction)
| Column | Type | Description |
| :--- | :--- | :--- |
| `article_id` | UUID | FK |
| `tag_id` | UUID | FK |

## 2. API Endpoints (REST)

### Auth
*   `POST /auth/login`
*   `POST /auth/wechat-login`

### Articles
*   `GET /articles` (Query params: page, category, search_term)
*   `GET /articles/:id`
*   `POST /articles/upload`
    *   *Body:* Multipart form-data (Image).
    *   *Response:* `{ task_id: "..." }` (Async processing).
*   `DELETE /articles/:id`

### Chat (RAG)
*   `POST /chat/query`
    *   *Body:* `{ query: "What did I save about Vue?", history: [...] }`
    *   *Logic:* Embed query -> Cosine Similarity Search on `articles.embedding` -> Send context + query to LLM -> Stream Response.

### Webhook (Async Updates)
*   Since image processing is slow, Client polls `GET /articles/status/:task_id` OR Backend sends WebSocket event.

## 3. Microservice Workflow (The "Processor")
When `/articles/upload` receives an image:
1.  Save Image to S3.
2.  Create DB Record (`status: processing`).
3.  Push Job to Redis Queue.
4.  **Worker Service** picks up Job -> Executes `05_Core_AI_Pipeline_Logic`.
5.  Update DB Record (`status: completed`, fill `content`).
