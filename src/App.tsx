import React, { useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { HomeView } from './components/HomeView';
import { CalendarView } from './components/CalendarView';
import { StatsView } from './components/StatsView';
import { ComposeView } from './components/ComposeView';
import { AnimatePresence } from 'motion/react';

type Tab = 'home' | 'calendar' | 'stats';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [isWriting, setIsWriting] = useState(false);

  return (
    <div className="min-h-screen bg-[#f7f5f8] dark:bg-[#1b0f23] text-slate-900 dark:text-slate-100 font-sans selection:bg-indigo-500/30 overflow-x-hidden">
      {/* Background Gradients */}
      <div className="fixed top-[-10%] left-[-10%] w-[50%] h-[30%] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="fixed bottom-[20%] right-[-5%] w-[60%] h-[40%] bg-purple-500/5 rounded-full blur-[80px] pointer-events-none" />

      <main className="max-w-md mx-auto min-h-screen flex flex-col relative z-10">
        {activeTab === 'home' && <HomeView onStart={() => setIsWriting(true)} />}
        {activeTab === 'calendar' && <CalendarView />}
        {activeTab === 'stats' && <StatsView />}
      </main>

      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      <AnimatePresence>
        {isWriting && (
          <ComposeView 
            onClose={() => setIsWriting(false)}
            onSave={(entry) => {
              console.log('Saving entry:', entry);
              setIsWriting(false);
              // In a real app, we would add this to the list and switch to calendar
              setActiveTab('calendar');
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
