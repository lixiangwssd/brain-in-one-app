import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, Article } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analyzes a screenshot to extract article details including Category.
 */
export const analyzeScreenshot = async (base64Image: string, mimeType: string): Promise<AnalysisResult> => {
  try {
    const prompt = `
      You are an expert Knowledge Base archivist. 
      I will provide a screenshot of a social media post or article.
      
      Extract and structure the information.
      
      1. Identify **Platform** (WeChat, Xiaohongshu, Douyin, Web).
      2. Extract **Title**. If none, generate a descriptive one.
      3. Identify **Author**.
      4. Extract **Main Content** text (OCR). Fix OCR errors.
      5. Create a **Summary** (max 3 sentences).
      6. Extract **URL** if visible.
      7. Generate 3-5 **Tags**.
      8. Assign a single **Category** from this list: [Technology, Lifestyle, News, Education, Entertainment, Finance, Health, Other].

      Return strict JSON.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          { inlineData: { mimeType: mimeType, data: base64Image } },
          { text: prompt },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            platform: { type: Type.STRING },
            author: { type: Type.STRING },
            summary: { type: Type.STRING },
            content: { type: Type.STRING },
            category: { type: Type.STRING, description: "One of: Technology, Lifestyle, News, Education, Entertainment, Finance, Health, Other" },
            url: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["title", "platform", "summary", "content", "tags", "category"]
        }
      }
    });

    if (!response.text) throw new Error("No response from Gemini");
    return JSON.parse(response.text) as AnalysisResult;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};

export const fetchAndParseArticle = async (url: string): Promise<string | null> => {
  try {
    if (!url || !url.startsWith('http')) return null;
    const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
    const response = await fetch(proxyUrl);
    if (!response.ok) return null;
    const data = await response.json();
    const html = data.contents;
    if (!html || html.length < 200) return null;

    const prompt = `
      Extract MAIN BODY CONTENT from this HTML.
      Return clean Markdown. Remove ads/nav.
      If Login/Captcha required, return "FALLBACK_TO_OCR".
      
      HTML: ${html.substring(0, 50000)}
    `;

    const result = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [{ text: prompt }] }
    });

    const text = result.text;
    if (text && text.includes("FALLBACK_TO_OCR")) return null;
    return text || null;
  } catch (error) {
    return null;
  }
};

/**
 * RAG Chat Functionality
 */
export const chatWithKnowledgeBase = async (query: string, articles: Article[]): Promise<string> => {
  try {
    // 1. Simple semantic filtering (in a real app, use vector embeddings)
    // We search for keywords in title, tags, or summary to find relevant context.
    const keywords = query.toLowerCase().split(' ').filter(w => w.length > 2);
    
    const relevantArticles = articles.map(article => {
      let score = 0;
      const text = `${article.title} ${article.tags.join(' ')} ${article.summary}`.toLowerCase();
      keywords.forEach(word => {
        if (text.includes(word)) score += 1;
      });
      return { article, score };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5); // Take top 5 relevant articles

    // 2. Construct Context
    let contextText = "";
    if (relevantArticles.length > 0) {
      contextText = "Here is some relevant information from the user's knowledge base:\n\n";
      relevantArticles.forEach((item, index) => {
        contextText += `[Article ${index + 1}]: Title: ${item.article.title}\nSummary: ${item.article.summary}\nContent Snippet: ${item.article.content.substring(0, 300)}...\n\n`;
      });
    } else {
      contextText = "No specific articles in the knowledge base matched this query directly. Answer based on general knowledge but mention you didn't find specific notes.";
    }

    // 3. Send to Gemini
    const prompt = `
      You are a helpful AI assistant for a personal knowledge base App called SnapBase.
      
      User Query: "${query}"
      
      ${contextText}
      
      Answer the user's question using the provided knowledge base context if applicable. 
      Be concise, friendly, and accurate. 
      If the information is found in the context, cite the article title.
    `;

    const result = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [{ text: prompt }] }
    });

    return result.text || "I couldn't generate a response.";

  } catch (error) {
    console.error("Chat Error:", error);
    return "Sorry, I encountered an error processing your request.";
  }
};