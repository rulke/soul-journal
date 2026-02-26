import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, Edit3 } from 'lucide-react';

interface HomeViewProps {
  onStart: () => void;
}

export function HomeView({ onStart }: HomeViewProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex-1 flex flex-col pt-16 px-6 pb-40"
    >
      <header className="mb-12 text-center">
        <p className="text-sm font-medium text-[#4B0082] uppercase tracking-widest mb-2 opacity-60">日记</p>
        <h1 className="text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">您的空间</h1>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center relative min-h-[350px] w-full max-w-sm mx-auto">
        {/* Abstract Cards */}
        <div className="absolute top-4 right-4 w-48 h-64 bg-indigo-200/40 dark:bg-indigo-900/30 backdrop-blur-md rounded-[24px] border border-white/40 transform rotate-6 z-10 shadow-xl" />
        <div className="absolute top-0 left-6 w-48 h-64 bg-purple-200/50 dark:bg-purple-900/40 backdrop-blur-md rounded-[24px] border border-white/40 transform -rotate-3 z-20 shadow-xl" />
        <div className="absolute top-8 w-52 h-72 bg-white/70 dark:bg-white/10 backdrop-blur-xl rounded-[24px] border border-white/60 z-30 flex flex-col items-center justify-center p-8 text-center shadow-2xl">
          <BookOpen className="text-[#4B0082] w-12 h-12 mb-4 opacity-80" />
          <p className="text-base text-slate-600 dark:text-slate-300 font-medium">从今天开始您的旅程</p>
        </div>
      </div>

      <div className="text-center mt-12 mb-10 max-w-xs mx-auto">
        <p className="text-slate-500 dark:text-slate-400 text-base leading-relaxed">
          您的日记本是空的。花点时间思考并写下您的第一个想法。
        </p>
      </div>

      <div className="flex justify-center">
        <button 
          onClick={onStart}
          className="relative group"
        >
          <div className="absolute inset-0 bg-[#4B0082] rounded-full blur-md opacity-30 group-hover:opacity-50 transition duration-300" />
          <div className="relative flex items-center justify-center h-14 px-10 bg-[#4B0082] rounded-full text-white text-base font-bold tracking-wide shadow-xl transform transition active:scale-95">
            <Edit3 className="mr-2 w-5 h-5" />
            开启第一篇日记
          </div>
        </button>
      </div>
    </motion.div>
  );
}
