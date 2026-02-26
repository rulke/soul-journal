import React from 'react';
import { motion } from 'motion/react';
import { TrendingUp, Book, Flame, Brain } from 'lucide-react';
import { AreaChart, Area, XAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { MOCK_STATS } from '../constants';

export function StatsView() {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex-1 flex flex-col pb-32"
    >
      <header className="pt-12 px-6 pb-4">
        <h1 className="text-slate-900 dark:text-white text-4xl font-extrabold tracking-tight">成长历程</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 font-medium">追踪您的心理健康</p>
      </header>

      <main className="flex flex-col gap-6 px-4 py-6">
        {/* Mood Chart */}
        <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl rounded-[32px] p-6 shadow-xl border border-white/50 dark:border-white/10 relative overflow-hidden">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h2 className="text-slate-800 dark:text-slate-100 text-lg font-bold">心情波动</h2>
              <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">最近30天</p>
            </div>
            <div className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
              <TrendingUp size={14} />
              稳定
            </div>
          </div>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_STATS.moodData}>
                <defs>
                  <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4B0082" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#4B0082" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#94a3b8', fontWeight: 600 }}
                  dy={10}
                />
                <Tooltip 
                  formatter={(value: number) => [value, '心情值']}
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                    backgroundColor: 'rgba(255, 255, 255, 0.9)'
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  name="心情值"
                  stroke="#4B0082" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#moodGradient)" 
                  dot={{ r: 4, fill: '#fff', stroke: '#4B0082', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: '#4B0082' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl rounded-[32px] p-6 shadow-xl border border-white/50 dark:border-white/10 relative overflow-hidden h-40 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div className="bg-indigo-50 dark:bg-indigo-900/30 p-2 rounded-2xl">
                <Book className="text-[#4B0082] w-6 h-6" />
              </div>
              <span className="text-emerald-600 text-xs font-bold bg-emerald-50 px-2 py-1 rounded-full">+5%</span>
            </div>
            <div>
              <h3 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">{MOCK_STATS.totalEntries}</h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs font-bold mt-1">总计日记</p>
            </div>
          </div>

          <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl rounded-[32px] p-6 shadow-xl border border-white/50 dark:border-white/10 relative overflow-hidden h-40 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div className="bg-orange-50 dark:bg-orange-900/30 p-2 rounded-2xl">
                <Flame className="text-orange-500 w-6 h-6" />
              </div>
              <span className="text-orange-600 text-xs font-bold bg-orange-100 px-2 py-1 rounded-full">活跃</span>
            </div>
            <div>
              <h3 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">{MOCK_STATS.streak}</h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs font-bold mt-1">连续天数</p>
            </div>
          </div>
        </div>

        <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl rounded-[32px] p-6 shadow-xl border border-white/50 dark:border-white/10 flex items-center gap-4">
          <div className="h-12 w-12 rounded-full bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center">
            <Brain className="text-[#4B0082] w-6 h-6" />
          </div>
          <div className="flex-1">
            <h4 className="text-slate-900 dark:text-white font-bold text-sm">最常使用的词</h4>
            <p className="text-slate-500 dark:text-slate-400 text-xs font-medium">基于您最近的内容</p>
          </div>
          <div className="px-4 py-2 bg-white dark:bg-slate-700 rounded-full shadow-sm border border-slate-100 dark:border-slate-600">
            <span className="text-[#4B0082] dark:text-indigo-300 font-bold text-sm">“{MOCK_STATS.mostUsedWord}”</span>
          </div>
        </div>
      </main>
    </motion.div>
  );
}
