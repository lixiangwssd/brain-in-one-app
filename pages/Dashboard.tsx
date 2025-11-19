import React, { useMemo, useState } from 'react';
import { Article, ViewState, User } from '../types';
import { ArticleCard } from '../components/ArticleCard';
import { Icons } from '../components/Icon';

interface DashboardProps {
  currentUser: User;
  articles: Article[];
  onNavigate: (view: ViewState, data?: any) => void;
  onDeleteArticles: (ids: string[]) => void;
  isExploreMode?: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  currentUser, 
  articles, 
  onNavigate, 
  onDeleteArticles,
  isExploreMode = false
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // --- Categorization Logic ---
  const categories = useMemo(() => {
    const unique = Array.from(new Set(articles.map(a => a.category || 'Other')));
    return ['All', ...unique.sort()];
  }, [articles]);

  const filteredArticles = useMemo(() => {
    let result = articles;

    // Filter by Category
    if (activeCategory !== 'All') {
      result = result.filter(a => (a.category || 'Other') === activeCategory);
    }

    // Filter by Search
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      result = result.filter(a => 
        a.title.toLowerCase().includes(lower) ||
        a.tags.some(t => t.toLowerCase().includes(lower))
      );
    }
    return result;
  }, [articles, searchTerm, activeCategory]);

  // --- Selection Mode Handlers ---
  const handleLongPress = (article: Article) => {
    setIsSelectionMode(true);
    toggleSelection(article.id);
  };

  const toggleSelection = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const exitSelectionMode = () => {
    setIsSelectionMode(false);
    setSelectedIds(new Set());
  };

  const handleBatchDelete = () => {
    if (selectedIds.size === 0) return;
    
    if (window.confirm(`Are you sure you want to delete ${selectedIds.size} items?`)) {
      onDeleteArticles(Array.from(selectedIds));
      exitSelectionMode();
    }
  };

  // --- Main Render ---
  return (
    <div className="min-h-screen pb-32 bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      {/* Header */}
      <header className={`sticky top-0 z-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-all duration-300`}>
        
        {isSelectionMode ? (
           // Selection Mode Header
           <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between h-[72px]">
             <div className="flex items-center gap-3">
               <button onClick={exitSelectionMode} className="text-slate-600 dark:text-slate-400">
                 <Icons.Close className="w-6 h-6" />
               </button>
               <span className="font-bold text-lg text-slate-900 dark:text-white">
                 {selectedIds.size} Selected
               </span>
             </div>
             <button 
               onClick={handleBatchDelete} 
               className="text-red-500 font-medium hover:bg-red-50 dark:hover:bg-red-900/20 px-3 py-1 rounded-lg"
             >
               Delete
             </button>
           </div>
        ) : (
          // Standard Header
          <div className="max-w-md mx-auto px-4 pt-4 pb-2">
             <div className="flex items-center gap-4 h-14 mb-2">
              {/* Search or Avatar Switcher */}
              {isSearchOpen ? (
                <div className="flex-1 flex items-center gap-2 animate-slide-in">
                  <div className="relative flex-1">
                    <Icons.Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      autoFocus
                      type="text"
                      placeholder={isExploreMode ? "Search community..." : "Search my knowledge..."}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white rounded-full pl-9 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                    />
                    {searchTerm && (
                      <button 
                        onClick={() => setSearchTerm('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 p-1"
                      >
                        <Icons.Close className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <button 
                    onClick={() => { setIsSearchOpen(false); setSearchTerm(''); }}
                    className="text-sm font-medium text-slate-500 dark:text-slate-400 px-2"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <>
                  {/* Avatar (Left) */}
                  <button 
                    onClick={() => onNavigate(ViewState.PROFILE)} 
                    className="flex items-center gap-3 group active:opacity-70 transition-opacity"
                  >
                    <div className="relative">
                        <img 
                          src={currentUser.avatar} 
                          alt={currentUser.name} 
                          className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-700 shadow-sm object-cover"
                        />
                        {/* Online dot */}
                        <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white dark:border-slate-900 rounded-full"></div>
                    </div>
                  </button>

                  <div className="flex-1" />

                  {/* Search Toggle (Right) */}
                  <button 
                    className="p-3 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors active:scale-95"
                    onClick={() => setIsSearchOpen(true)} 
                  >
                    <Icons.Search className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          
            {/* Category Tabs - Horizontal Scroll */}
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    activeCategory === cat 
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' 
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* List Content */}
      <main className="max-w-md mx-auto px-4 py-4">
        {filteredArticles.length === 0 ? (
          <div className="text-center py-20 opacity-50">
             <Icons.BookOpen className="w-12 h-12 mx-auto mb-2 text-slate-400" />
             <p className="text-sm">
               {isExploreMode ? "No community articles yet." : "No articles found."}
             </p>
          </div>
        ) : (
          <div className="animate-slide-in">
            {filteredArticles.map(article => (
              <ArticleCard 
                key={article.id} 
                article={article}
                isSelectionMode={isSelectionMode}
                isSelected={selectedIds.has(article.id)}
                onClick={(a) => {
                  if (isSelectionMode) toggleSelection(a.id);
                  else onNavigate(ViewState.ARTICLE_DETAIL, a);
                }}
                onLongPress={handleLongPress}
                onDelete={(id) => onDeleteArticles([id])}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};