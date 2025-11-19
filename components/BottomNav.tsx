import React from 'react';
import { ViewState } from '../types';
import { Icons } from './Icon';

interface BottomNavProps {
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentView, onNavigate }) => {
  if (currentView === ViewState.AUTH || currentView === ViewState.ARTICLE_DETAIL) {
    return null;
  }

  const navItemClass = (isActive: boolean) => 
    `flex flex-col items-center justify-center w-full h-full space-y-1 transition-all duration-200 active:scale-95 ${
      isActive 
        ? 'text-slate-900 dark:text-white' 
        : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
    }`;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 h-[80px] pb-safe z-40 shadow-[0_-1px_3px_rgba(0,0,0,0.05)]">
      <div className="h-full max-w-md mx-auto px-1 grid grid-cols-5 items-center pb-2">
        
        {/* 1. Collection (Home) */}
        <button 
          onClick={() => onNavigate(ViewState.DASHBOARD)}
          className={`h-14 ${navItemClass(currentView === ViewState.DASHBOARD)}`}
        >
          <Icons.Home className="w-6 h-6" strokeWidth={currentView === ViewState.DASHBOARD ? 2.5 : 2} />
          <span className="text-[10px] font-medium">Collection</span>
        </button>

        {/* 2. Explore */}
        <button 
          onClick={() => onNavigate(ViewState.EXPLORE)}
          className={`h-14 ${navItemClass(currentView === ViewState.EXPLORE)}`}
        >
          <Icons.Compass className="w-6 h-6" strokeWidth={currentView === ViewState.EXPLORE ? 2.5 : 2} />
          <span className="text-[10px] font-medium">Explore</span>
        </button>

        {/* 3. New (Add) - Centered & Inline to fix asymmetry */}
        <div className="flex justify-center items-center h-14">
           <button 
             onClick={() => onNavigate(ViewState.SCANNER)}
             className="w-12 h-12 bg-slate-900 dark:bg-white rounded-xl flex items-center justify-center shadow-lg shadow-slate-900/20 dark:shadow-white/10 transition-transform active:scale-90 hover:scale-105"
           >
             <Icons.Plus className="w-6 h-6 text-white dark:text-slate-900" strokeWidth={3} />
           </button>
        </div>

        {/* 4. AI Chat */}
        <button 
          onClick={() => onNavigate(ViewState.CHAT)}
          className={`h-14 ${navItemClass(currentView === ViewState.CHAT)}`}
        >
          <Icons.Chat className="w-6 h-6" strokeWidth={currentView === ViewState.CHAT ? 2.5 : 2} />
          <span className="text-[10px] font-medium">AI Chat</span>
        </button>

        {/* 5. Me (Profile) */}
        <button 
          onClick={() => onNavigate(ViewState.PROFILE)} 
          className={`h-14 ${navItemClass(currentView === ViewState.PROFILE)}`}
        >
          <Icons.User className="w-6 h-6" strokeWidth={currentView === ViewState.PROFILE ? 2.5 : 2} />
          <span className="text-[10px] font-medium">Me</span>
        </button>

      </div>
    </div>
  );
};