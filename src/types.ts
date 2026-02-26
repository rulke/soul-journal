export interface JournalEntry {
  id: string;
  date: Date;
  title: string;
  content: string;
  mood: number; // 1-5
  imageUrl?: string;
}

export interface Stats {
  totalEntries: number;
  streak: number;
  mostUsedWord: string;
  moodData: { day: string; value: number }[];
}
