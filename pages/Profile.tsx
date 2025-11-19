import React from 'react';
import { User, Article } from '../types';
import { Icons } from '../components/Icon';
import { authService } from '../services/authService';

interface ProfileProps {
  user: User;
  articles: Article[];
  onLogout: () => void;
  toggleTheme: () => void;
  isDarkMode: boolean;
}

export const Profile: React.FC<ProfileProps> = ({ user, articles, onLogout, toggleTheme, isDarkMode }) => {
  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      authService.logout();
      onLogout();
    }
  };

  const totalArticles = articles.length;
  const categories = [...new Set(articles.map(a => a.category || 'Other'))];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-24">
      {/* Header */}
      <div className="bg-slate-900 dark:bg-black h-40 relative">
        <div className="absolute -bottom-12 left-1/2 -translate-x-1/2">
          <img 
            src={user.avatar} 
            alt={user.name} 
            className="w-24 h-24 rounded-full border-4 border-slate-50 dark:border-slate-950 shadow-md bg-slate-200"
          />
        </div>
      </div>

      <div className="mt-14 text-center px-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">{user.name}</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">{user.email}</p>
      </div>

      {/* Stats */}
      <div className="max-w-md mx-auto mt-8 px-4">
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 text-center">
            <div className="text-2xl font-bold text-slate-900 dark:text-white">{totalArticles}</div>
            <div className="text-xs text-slate-400 uppercase tracking-wide font-medium">Saved</div>
          </div>
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 text-center">
            <div className="text-2xl font-bold text-slate-900 dark:text-white">{categories.length}</div>
            <div className="text-xs text-slate-400 uppercase tracking-wide font-medium">Categories</div>
          </div>
        </div>

        {/* Settings */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden mb-6">
          
          {/* Theme Toggle */}
          <div 
            onClick={toggleTheme}
            className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300">
                {isDarkMode ? <Icons.Moon className="w-4 h-4" /> : <Icons.Sun className="w-4 h-4" />}
              </div>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Dark Mode</span>
            </div>
            <div className={`w-10 h-6 rounded-full p-1 transition-colors ${isDarkMode ? 'bg-slate-700' : 'bg-slate-200'}`}>
              <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${isDarkMode ? 'translate-x-4' : ''}`} />
            </div>
          </div>

          <div className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
             <div className="flex items-center gap-3">
               <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300">
                 <Icons.Settings className="w-4 h-4" />
               </div>
               <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Preferences</span>
             </div>
             <Icons.Back className="w-4 h-4 rotate-180 text-slate-400" />
          </div>
        </div>

        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 text-red-500 font-medium py-3 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"
        >
          <Icons.LogOut className="w-5 h-5" />
          Sign Out
        </button>
      </div>
    </div>
  );
};