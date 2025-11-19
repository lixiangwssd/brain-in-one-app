export enum ViewState {
  AUTH = 'AUTH',
  DASHBOARD = 'DASHBOARD',
  EXPLORE = 'EXPLORE',
  SCANNER = 'SCANNER',
  ARTICLE_DETAIL = 'ARTICLE_DETAIL',
  PROFILE = 'PROFILE',
  CHAT = 'CHAT',
}

export type ScanStatus = 'idle' | 'analyzing_image' | 'fetching_content' | 'complete' | 'error';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
}

export interface Article {
  id: string;
  userId: string;
  title: string;
  platform: 'WeChat' | 'Xiaohongshu' | 'Douyin' | 'Twitter' | 'Other';
  author?: string;
  summary: string;
  content: string;
  category: string; // Added category
  originalUrl?: string;
  tags: string[];
  createdAt: number;
  imageUrl?: string;
}

export interface AnalysisResult {
  title: string;
  platform: string;
  author: string;
  summary: string;
  content: string;
  category: string;
  url: string;
  tags: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}