import React from 'react';
import { Article } from '../types';
import { Icons } from '../components/Icon';

interface ArticleDetailProps {
  article: Article;
  onBack: () => void;
  onDelete: (id: string) => void;
}

export const ArticleDetail: React.FC<ArticleDetailProps> = ({ article, onBack, onDelete }) => {
  
  const handleDelete = () => {
    if(window.confirm('Are you sure you want to delete this article?')) {
      onDelete(article.id);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col transition-colors">
      {/* Sticky Header */}
      <div className="sticky top-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 px-4 py-3 flex justify-between items-center z-10">
        <button 
          onClick={onBack}
          className="p-2 -ml-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
        >
          <Icons.Back className="w-6 h-6" />
        </button>
        <div className="flex gap-2">
          <button 
            onClick={handleDelete}
            className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
          >
            <Icons.Delete className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Hero / Image Section if available */}
        {article.imageUrl && (
          <div className="w-full h-48 sm:h-64 bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
            <img 
              src={article.imageUrl} 
              alt="Original Screenshot" 
              className="w-full h-full object-cover opacity-90 hover:opacity-100 transition-opacity"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
              <span className="text-white/90 text-xs font-bold bg-black/30 px-2 py-1 rounded backdrop-blur-sm">
                Source: {article.platform}
              </span>
            </div>
          </div>
        )}

        <div className="max-w-3xl mx-auto px-6 py-8">
          {/* Metadata */}
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-tight mb-3">
              {article.title}
            </h1>
            
            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
              {article.author && (
                <div className="flex items-center gap-1">
                  <div className="w-6 h-6 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300">
                    {article.author[0]}
                  </div>
                  <span>{article.author}</span>
                </div>
              )}
              <span>•</span>
              <span>{new Date(article.createdAt).toLocaleDateString()}</span>
            </div>
          </div>

          {/* URL Link */}
          {article.originalUrl && (
            <a 
              href={article.originalUrl} 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 p-3 rounded-lg mb-8 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-colors group"
            >
              <Icons.Link className="w-4 h-4" />
              <span className="text-sm font-medium truncate">{article.originalUrl}</span>
              <Icons.Link className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-50 transition-opacity" />
            </a>
          )}

          {/* Summary Box */}
          <div className="bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-400 p-4 rounded-r-lg mb-8">
            <h3 className="text-amber-800 dark:text-amber-400 font-semibold text-sm mb-1 uppercase tracking-wide">AI Summary</h3>
            <p className="text-amber-900 dark:text-amber-200 text-base leading-relaxed">
              {article.summary}
            </p>
          </div>

          {/* Main Body */}
          <div className="prose prose-slate dark:prose-invert max-w-none">
            {article.content.split('\n').map((paragraph, idx) => (
              <p key={idx} className="mb-4 text-slate-700 dark:text-slate-300 leading-7">
                {paragraph}
              </p>
            ))}
          </div>

          {/* Tags */}
          <div className="mt-12 pt-6 border-t border-slate-100 dark:border-slate-800">
            <h4 className="text-sm font-medium text-slate-400 mb-3">Tags</h4>
            <div className="flex flex-wrap gap-2">
              {article.tags.map(tag => (
                <span key={tag} className="text-sm text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};