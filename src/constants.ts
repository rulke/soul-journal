import { JournalEntry } from './types';

export const MOCK_ENTRIES: JournalEntry[] = [
  {
    id: '1',
    date: new Date(2023, 9, 26),
    title: '反思成长',
    content: '今天是内省的一天。我意识到我所采取的小小步伐终于开始显现出成果...',
    mood: 4,
    imageUrl: 'https://picsum.photos/seed/journal1/800/600'
  },
  {
    id: '2',
    date: new Date(2023, 9, 5),
    title: '美好的清晨',
    content: '早起看到窗外的阳光，感觉充满了动力。',
    mood: 5,
  },
  {
    id: '3',
    date: new Date(2023, 9, 12),
    title: '工作挑战',
    content: '今天遇到了一些困难，但最终还是解决了。',
    mood: 3,
  }
];

export const MOCK_STATS = {
  totalEntries: 142,
  streak: 12,
  mostUsedWord: '感恩',
  moodData: [
    { day: '周一', value: 3 },
    { day: '周二', value: 4 },
    { day: '周三', value: 3.5 },
    { day: '周四', value: 4.2 },
    { day: '周五', value: 3.8 },
    { day: '周六', value: 2.5 },
    { day: '周日', value: 4.5 },
  ]
};
