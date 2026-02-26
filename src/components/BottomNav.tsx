import React from 'react';
import { Home, Calendar, BarChart2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface BottomNavProps {
  activeTab: 'home' | 'calendar' | 'stats';
  onTabChange: (tab: 'home' | 'calendar' | 'stats') => void;
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const tabs = [
    { id: 'home', label: '主页', icon: Home },
    { id: 'calendar', label: '日历', icon: Calendar },
    { id: 'stats', label: '统计', icon: BarChart2 },
  ] as const;

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[90%] max-w-[420px] z-50">
      <nav className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-[40px] shadow-2xl border border-white/50 dark:border-white/10 flex items-center justify-around p-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-3 rounded-full transition-all duration-300",
                isActive 
                  ? "bg-[#4B0082] text-white shadow-lg shadow-indigo-500/30 px-6" 
                  : "text-slate-400 dark:text-slate-500 hover:text-slate-600"
              )}
            >
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              {isActive && <span className="text-sm font-semibold">{tab.label}</span>}
              {!isActive && <span className="sr-only">{tab.label}</span>}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
