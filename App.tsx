import React, { useState, useEffect, useMemo } from 'react';
import { Dashboard } from './pages/Dashboard';
import { Scanner } from './pages/Scanner';
import { ArticleDetail } from './pages/ArticleDetail';
import { AuthPage } from './pages/AuthPage';
import { Profile } from './pages/Profile';
import { ChatPage } from './pages/ChatPage';
import { BottomNav } from './components/BottomNav';
import { ViewState, Article, User } from './types';
import { authService } from './services/authService';

const STORAGE_KEY = 'snapbase_articles_v2';
const THEME_KEY = 'snapbase_theme';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.AUTH);
  const [articles, setArticles] = useState<Article[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Initialize app
  useEffect(() => {
    // 1. Check Session
    const user = authService.getCurrentUser();
    if (user) {
      setCurrentUser(user);
      setCurrentView(ViewState.DASHBOARD);
    }

    // 2. Load Articles
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setArticles(JSON.parse(saved));
      } catch (e) { console.error(e); }
    }

    // 3. Load Theme
    const savedTheme = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  // Persist Articles
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(articles));
  }, [articles]);

  // Toggle Theme
  const toggleTheme = () => {
    setIsDarkMode(prev => {
      const next = !prev;
      if (next) document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
      localStorage.setItem(THEME_KEY, next ? 'dark' : 'light');
      return next;
    });
  };

  // Filter articles for current user
  const userArticles = useMemo(() => {
    if (!currentUser) return [];
    return articles.filter(a => a.userId === currentUser.id);
  }, [articles, currentUser]);

  // Handlers
  const handleNavigate = (view: ViewState, data?: any) => {
    if (view === ViewState.ARTICLE_DETAIL && data) {
      setSelectedArticle(data);
    }
    setCurrentView(view);
  };

  const handleSaveArticle = (article: Article) => {
    setArticles(prev => [article, ...prev]);
    setCurrentView(ViewState.ARTICLE_DETAIL);
    setSelectedArticle(article);
  };

  const handleDeleteArticles = (ids: string[]) => {
    setArticles(prev => prev.filter(a => !ids.includes(a.id)));
    
    // If we are currently viewing one of the deleted articles, go back to dashboard
    if (currentView === ViewState.ARTICLE_DETAIL && selectedArticle && ids.includes(selectedArticle.id)) {
      setCurrentView(ViewState.DASHBOARD);
      setSelectedArticle(null);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView(ViewState.AUTH);
  };

  if (!currentUser || currentView === ViewState.AUTH) {
    return <AuthPage onLoginSuccess={(u) => { setCurrentUser(u); setCurrentView(ViewState.DASHBOARD); }} />;
  }

  return (
    <>
      <div className="pb-20">
        {(currentView === ViewState.DASHBOARD || currentView === ViewState.EXPLORE) && (
          <Dashboard 
            currentUser={currentUser}
            articles={userArticles} 
            onNavigate={handleNavigate} 
            onDeleteArticles={handleDeleteArticles}
            isExploreMode={currentView === ViewState.EXPLORE}
          />
        )}
        
        {currentView === ViewState.CHAT && (
          <ChatPage articles={userArticles} />
        )}

        {currentView === ViewState.PROFILE && (
          <Profile 
            user={currentUser}
            articles={userArticles}
            onLogout={handleLogout}
            toggleTheme={toggleTheme}
            isDarkMode={isDarkMode}
          />
        )}

        {currentView === ViewState.SCANNER && (
          <Scanner 
            currentUser={currentUser}
            onSave={handleSaveArticle} 
            onCancel={() => setCurrentView(ViewState.DASHBOARD)} 
          />
        )}

        {currentView === ViewState.ARTICLE_DETAIL && selectedArticle && (
          <ArticleDetail 
            article={selectedArticle}
            onBack={() => setCurrentView(ViewState.DASHBOARD)}
            onDelete={(id) => handleDeleteArticles([id])}
          />
        )}
      </div>

      <BottomNav 
        currentView={currentView} 
        onNavigate={handleNavigate} 
      />
    </>
  );
};

export default App;