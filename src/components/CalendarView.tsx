import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, isSameMonth, isSameDay, addDays, eachDayOfInterval } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { MOCK_ENTRIES } from '../constants';
import { cn } from '../lib/utils';

export function CalendarView() {
  const [currentMonth, setCurrentMonth] = useState(new Date(2023, 9, 1)); // Oct 2023 as per screenshot
  const [selectedDate, setSelectedDate] = useState(new Date(2023, 9, 26));

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const selectedEntry = MOCK_ENTRIES.find(entry => isSameDay(entry.date, selectedDate));

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex-1 flex flex-col pb-32"
    >
      <header className="px-6 pt-12 pb-4">
        <p className="text-slate-500 dark:text-gray-400 text-sm font-medium mb-1 uppercase tracking-wider">日记</p>
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">日历</h1>
      </header>

      <div className="px-4 py-2">
        <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-white/50 dark:border-white/10">
          <div className="flex items-center justify-between mb-8">
            <button onClick={prevMonth} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors">
              <ChevronLeft className="w-6 h-6 text-slate-600 dark:text-slate-300" />
            </button>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {format(currentMonth, 'yyyy年MM月', { locale: zhCN })}
            </h2>
            <button onClick={nextMonth} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors">
              <ChevronRight className="w-6 h-6 text-slate-600 dark:text-slate-300" />
            </button>
          </div>

          <div className="grid grid-cols-7 mb-4">
            {['日', '一', '二', '三', '四', '五', '六'].map(day => (
              <div key={day} className="text-center text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-2">
            {calendarDays.map((day, idx) => {
              const isCurrentMonth = isSameMonth(day, monthStart);
              const isSelected = isSameDay(day, selectedDate);
              const hasEntry = MOCK_ENTRIES.some(entry => isSameDay(entry.date, day));
              const isToday = isSameDay(day, new Date()); 

              return (
                <button
                  key={idx}
                  onClick={() => setSelectedDate(day)}
                  className={cn(
                    "h-12 w-full flex flex-col items-center justify-center rounded-2xl text-sm font-medium transition-all relative",
                    !isCurrentMonth && "opacity-0 pointer-events-none",
                    isSelected && "bg-indigo-100 dark:bg-indigo-900/30 ring-1 ring-indigo-500/30 text-indigo-900 dark:text-indigo-100",
                    isToday && !isSelected && "bg-[#4B0082] text-white shadow-lg shadow-indigo-500/20",
                    !isSelected && !isToday && "text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50"
                  )}
                >
                  {format(day, 'd')}
                  {hasEntry && (
                    <div className={cn(
                      "h-1 w-1 rounded-full mt-0.5",
                      isToday ? "bg-white" : "bg-[#4B0082]"
                    )} />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="px-6 py-8">
        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">已选日记</h3>
        {selectedEntry ? (
          <div className="relative overflow-hidden rounded-3xl h-64 shadow-2xl group">
            <img 
              src={selectedEntry.imageUrl || 'https://picsum.photos/seed/journal/800/600'} 
              alt={selectedEntry.title}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            
            <div className="absolute top-4 left-4">
              <div className="bg-white/20 backdrop-blur-md rounded-2xl px-4 py-2 inline-flex items-center gap-2 border border-white/30">
                <CalendarIcon className="w-4 h-4 text-white" />
                <span className="text-xs font-bold text-white">
                  {format(selectedEntry.date, 'yyyy年MM月dd日', { locale: zhCN })}
                </span>
              </div>
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
              <h4 className="text-3xl font-bold mb-2">{selectedEntry.title}</h4>
              <p className="text-white/80 line-clamp-2 text-sm leading-relaxed">
                {selectedEntry.content}
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-slate-100 dark:bg-slate-800/50 rounded-3xl h-32 flex items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-700">
            <p className="text-slate-400 text-sm">这一天没有记录</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
