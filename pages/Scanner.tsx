import React, { useState, useRef } from 'react';
import { ViewState, Article, ScanStatus, User } from '../types';
import { Icons } from '../components/Icon';
import { analyzeScreenshot, fetchAndParseArticle } from '../services/geminiService';

interface ScannerProps {
  currentUser: User;
  onSave: (article: Article) => void;
  onCancel: () => void;
}

export const Scanner: React.FC<ScannerProps> = ({ currentUser, onSave, onCancel }) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [status, setStatus] = useState<ScanStatus>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to read file as Base64
  const readFileAsBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // Remove Data URL prefix for API
        const base64 = result.split(',')[1]; 
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // 1. Setup Preview
    const objectUrl = URL.createObjectURL(file);
    setImagePreview(objectUrl);
    setError(null);
    setStatus('analyzing_image');
    setStatusMessage('Analyzing screenshot structure & text...');

    try {
      // 2. Analyze Screenshot (Gemini Vision)
      const base64 = await readFileAsBase64(file);
      const analysis = await analyzeScreenshot(base64, file.type);
      
      let finalContent = analysis.content;

      // 3. If URL found, attempt Smart Fetch
      if (analysis.url && analysis.url.startsWith('http')) {
        setStatus('fetching_content');
        setStatusMessage('URL detected. Fetching full article content...');
        
        const fullContent = await fetchAndParseArticle(analysis.url);
        if (fullContent) {
          finalContent = fullContent;
          console.log("Successfully replaced OCR content with fetched content");
        } else {
          console.log("Using OCR content as fallback");
        }
      }

      // 4. Prepare Result
      setStatus('complete');
      setStatusMessage('Done!');

      const newArticle: Article = {
        id: crypto.randomUUID(),
        userId: currentUser.id,
        title: analysis.title,
        platform: analysis.platform as any,
        author: analysis.author,
        summary: analysis.summary,
        content: finalContent,
        category: analysis.category,
        originalUrl: analysis.url,
        tags: analysis.tags,
        createdAt: Date.now(),
        imageUrl: objectUrl 
      };

      // Small delay to show completion animation
      setTimeout(() => {
        onSave(newArticle);
      }, 800);

    } catch (err) {
      console.error(err);
      setError("Failed to analyze the screenshot. Please try again.");
      setStatus('error');
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const isProcessing = status === 'analyzing_image' || status === 'fetching_content';

  return (
    <div className="fixed inset-0 bg-slate-900 z-50 flex flex-col animate-fade-in">
      {/* Toolbar */}
      <div className="flex justify-between items-center p-4 text-white">
        <button onClick={onCancel} className="p-2 hover:bg-white/10 rounded-full transition-colors">
          <Icons.Back className="w-6 h-6" />
        </button>
        <span className="font-medium">New Entry</span>
        <div className="w-10" /> {/* Spacer */}
      </div>

      {/* Main Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        {isProcessing || status === 'complete' ? (
          <div className="text-center space-y-6">
            <div className="relative mx-auto w-32 h-32">
              {status !== 'complete' && (
                <>
                  <div className="absolute inset-0 border-4 border-indigo-500/30 rounded-full animate-pulse"></div>
                  <div className="absolute inset-0 border-t-4 border-indigo-500 rounded-full animate-spin"></div>
                </>
              )}
              {status === 'complete' && (
                 <div className="absolute inset-0 border-4 border-green-500 rounded-full flex items-center justify-center bg-green-500/20">
                    <Icons.Plus className="w-12 h-12 text-green-400" />
                 </div>
              )}
              {imagePreview && status !== 'complete' && (
                <img 
                  src={imagePreview} 
                  alt="Analyzing" 
                  className="absolute inset-2 w-[calc(100%-16px)] h-[calc(100%-16px)] object-cover rounded-full opacity-50"
                />
              )}
            </div>
            <div className="animate-fade-in">
              <h2 className="text-2xl font-bold text-white mb-2">
                {status === 'analyzing_image' && 'Reading Screenshot...'}
                {status === 'fetching_content' && 'Fetching Source...'}
                {status === 'complete' && 'Saved!'}
              </h2>
              <p className="text-slate-400 max-w-xs mx-auto transition-all duration-300">
                {statusMessage}
              </p>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-md space-y-8">
            <div 
              onClick={triggerFileInput}
              className="border-2 border-dashed border-slate-600 rounded-2xl bg-slate-800/50 hover:bg-slate-800 transition-colors cursor-pointer h-96 flex flex-col items-center justify-center group"
            >
              <div className="w-20 h-20 bg-slate-700 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Icons.Image className="w-10 h-10 text-slate-300" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Upload Screenshot</h3>
              <p className="text-slate-400 text-center px-8 text-sm leading-relaxed">
                Supports WeChat, Xiaohongshu, Douyin & Web.<br/>
                <span className="text-indigo-400">Auto-fetches full articles from URLs.</span>
              </p>
            </div>

            {error && (
               <div className="bg-red-500/10 border border-red-500 text-red-200 p-4 rounded-lg text-center">
                 {error}
                 <button 
                   onClick={() => setError(null)}
                   className="block w-full mt-2 text-sm font-bold uppercase tracking-wide"
                 >
                   Dismiss
                 </button>
               </div>
            )}
          </div>
        )}

        <input 
          type="file" 
          accept="image/*" 
          className="hidden" 
          ref={fileInputRef}
          onChange={handleFileChange}
        />
      </div>
    </div>
  );
};