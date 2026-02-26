import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { X, Save, Image as ImageIcon, Smile, Trash2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface ComposeViewProps {
  onClose: () => void;
  onSave: (entry: { title: string; content: string; mood: number; image?: string }) => void;
}

export function ComposeView({ onClose, onSave }: ComposeViewProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState(3);
  const [image, setImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const moods = [
    { value: 1, label: '😢' },
    { value: 2, label: '😕' },
    { value: 3, label: '😐' },
    { value: 4, label: '🙂' },
    { value: 5, label: '😊' },
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: '100%' }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: '100%' }}
      className="fixed inset-0 z-[100] bg-[#f7f5f8] dark:bg-[#1b0f23] flex flex-col"
    >
      <header className="px-6 pt-12 pb-4 flex items-center justify-between">
        <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
          <X className="w-6 h-6 text-slate-600 dark:text-slate-300" />
        </button>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">新日记</h2>
        <button 
          onClick={() => onSave({ title, content, mood, image: image || undefined })}
          disabled={!title || !content}
          className="p-2 text-[#4B0082] dark:text-indigo-400 disabled:opacity-30 transition-opacity"
        >
          <Save className="w-6 h-6" />
        </button>
      </header>

      <main className="flex-1 flex flex-col px-6 py-4 gap-6 overflow-y-auto">
        <div className="flex flex-col gap-2">
          <input
            type="text"
            placeholder="标题"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-3xl font-bold bg-transparent border-none outline-none placeholder:text-slate-300 dark:placeholder:text-slate-700 text-slate-900 dark:text-white"
          />
          <div className="h-px bg-slate-200 dark:bg-slate-800 w-full" />
        </div>

        <div className="flex items-center gap-4">
          <div className="flex-1 flex items-center bg-white/50 dark:bg-slate-800/50 p-3 rounded-2xl border border-white/50 dark:border-white/10">
            <div className="flex-1 flex justify-between px-4">
              {moods.map((m) => (
                <button
                  key={m.value}
                  onClick={() => setMood(m.value)}
                  className={cn(
                    "text-xl transition-transform",
                    mood === m.value ? "scale-150" : "opacity-40 grayscale"
                  )}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageUpload} 
            accept="image/*" 
            className="hidden" 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              "p-4 rounded-2xl border transition-all",
              image 
                ? "bg-indigo-100 dark:bg-indigo-900/30 border-indigo-500/30 text-indigo-600" 
                : "bg-white/50 dark:bg-slate-800/50 border-white/50 dark:border-white/10 text-slate-400"
            )}
          >
            <ImageIcon className="w-5 h-5" />
          </button>
        </div>

        {image && (
          <div className="relative rounded-3xl overflow-hidden aspect-video shadow-lg group">
            <img src={image} alt="Uploaded" className="w-full h-full object-cover" />
            <button 
              onClick={() => setImage(null)}
              className="absolute top-4 right-4 p-2 bg-black/50 backdrop-blur-md rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}

        <textarea
          placeholder="记录下您的想法..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="flex-1 bg-transparent border-none outline-none resize-none placeholder:text-slate-300 dark:placeholder:text-slate-700 text-slate-700 dark:text-slate-300 leading-relaxed text-lg"
        />
      </main>
    </motion.div>
  );
}
