# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Visual Knowledge Keeper App - an AI-powered application that captures, analyzes, and organizes content from social media screenshots. Users can scan or upload screenshots, and the app extracts text, generates summaries, and organizes the content for later reference.

## Technology Stack

- **Frontend**: React 19.2.0 with TypeScript
- **Build Tool**: Vite 6.2.0
- **Styling**: Tailwind CSS utilities
- **AI Integration**: Google Gemini AI (@google/genai)
- **Icons**: Lucide React
- **State Management**: Local React state with localStorage persistence

## Common Commands

```bash
npm install        # Install dependencies
npm run dev        # Start development server (port 3000)
npm run build      # Build for production
npm run preview    # Preview production build
```

## Architecture

### Directory Structure
- `pages/` - Main application pages (Dashboard, Scanner, ArticleDetail, ChatPage, Profile, AuthPage)
- `components/` - Reusable UI components (ArticleCard, BottomNav, Icon)
- `services/` - API integrations (authService.ts, geminiService.ts)
- `docs/` - Technical documentation and specifications

### Key Design Patterns

1. **Local-First Storage**: All data is stored in localStorage using a standardized format:
   - Articles: `brainkeeper_articles` array
   - User settings: `brainkeeper_user` object
   - Authentication tokens: `brainkeeper_token`

2. **AI Processing Pipeline**:
   - Screenshots → Base64 encoding → Gemini AI analysis → Structured article object
   - Uses structured JSON schema prompts for consistent output

3. **Masonry Layout**: Dashboard uses CSS columns for Pinterest-style grid layout

### Environment Setup

Required environment variables (create `.env.local`):
```
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

## Important Notes

- The current implementation is a React web prototype, but documentation indicates plans for UniApp cross-platform deployment
- Authentication is currently session-based with simple email validation
- All AI processing happens client-side via Gemini API
- The app supports dark mode based on system preferences
- Images are stored as base64 strings in localStorage (not scalable for production)