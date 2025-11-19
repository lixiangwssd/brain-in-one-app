import React, { useRef, useState } from 'react';
import { Article } from '../types';
import { Icons } from './Icon';

interface ArticleCardProps {
  article: Article;
  isSelectionMode: boolean;
  isSelected: boolean;
  onClick: (article: Article) => void;
  onLongPress: (article: Article) => void;
  onDelete: (id: string) => void;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({ 
  article, 
  isSelectionMode, 
  isSelected,
  onClick, 
  onLongPress, 
  onDelete 
}) => {
  const [swipeOffset, setSwipeOffset] = useState(0);
  const touchStartX = useRef<number | null>(null);
  
  // --- Touch Handlers for Swipe ---
  const handleTouchStart = (e: React.TouchEvent) => {
    if (isSelectionMode) return;
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isSelectionMode || touchStartX.current === null) return;
    const currentX = e.targetTouches[0].clientX;
    const diff = touchStartX.current - currentX;
    
    // Only allow swiping left (positive diff), max 100px
    if (diff > 0 && diff < 120) {
      setSwipeOffset(diff);
    }
  };

  const handleTouchEnd = () => {
    if (isSelectionMode) return;
    if (swipeOffset > 80) {
      setSwipeOffset(100); 
    } else {
      setSwipeOffset(0);
    }
    touchStartX.current = null;
  };

  // --- Long Press Handler ---
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startPress = () => {
    if (isSelectionMode) return;
    timerRef.current = setTimeout(() => {
      onLongPress(article);
      if (navigator.vibrate) navigator.vibrate(50);
    }, 500);
  };

  const endPress = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  return (
    <div className="relative w-full h-24 mb-3 overflow-hidden rounded-xl select-none">
      {/* Background Delete Action (Red Layer) */}
      <div 
        className="absolute inset-0 bg-red-500 flex items-center justify-end pr-6 rounded-xl cursor-pointer active:bg-red-600 transition-colors"
        onClick={(e) => {
          e.stopPropagation();
          if (window.confirm("Delete this article?")) {
             onDelete(article.id);
             setSwipeOffset(0);
          }
        }}
      >
        <Icons.Delete className="text-white w-6 h-6" />
      </div>

      {/* Foreground Card */}
      <div 
        className={`absolute inset-0 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl flex overflow-hidden transition-transform duration-200 ease-out ${isSelected ? 'ring-2 ring-slate-900 dark:ring-slate-100 bg-slate-50 dark:bg-slate-700' : ''}`}
        style={{ transform: `translateX(-${swipeOffset}px)` }}
        onClick={(e) => {
          if (swipeOffset > 0) {
             // If swiped open, tapping cancels the swipe
             e.stopPropagation();
             setSwipeOffset(0);
          } else {
             onClick(article);
          }
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={startPress}
        onMouseUp={endPress}
        onMouseLeave={endPress}
        onTouchStartCapture={startPress} // Mobile specific for long press
        onTouchEndCapture={endPress}
      >
        {/* Selection Checkbox (Visible in Mode) */}
        {isSelectionMode && (
          <div className="w-10 flex items-center justify-center border-r border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
            {isSelected ? (
              <Icons.Check className="w-6 h-6 text-slate-900 dark:text-white fill-current" />
            ) : (
              <div className="w-5 h-5 rounded-full border-2 border-slate-300 dark:border-slate-500" />
            )}
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 p-3 flex flex-col justify-center min-w-0">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2 mb-1">
            {article.title}
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 font-medium uppercase tracking-wide">
              {article.platform}
            </span>
            <span className="text-[10px] text-slate-400">
              {new Date(article.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>

        {/* Thumbnail Image */}
        {article.imageUrl ? (
          <div className="w-24 h-full bg-slate-100 dark:bg-slate-900 shrink-0">
            <img 
              src={article.imageUrl} 
              alt="" 
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="w-24 h-full bg-slate-100 dark:bg-slate-700 shrink-0 flex items-center justify-center">
            <Icons.Image className="w-8 h-8 text-slate-300 dark:text-slate-500" />
          </div>
        )}
      </div>
    </div>
  );
};