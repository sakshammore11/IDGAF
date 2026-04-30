// Local storage utilities for IDGAF app

export interface JournalEntry {
  id: string;
  date: string;
  heavy: string;
  release: string;
  matters: string;
  mood: number;
}

export interface ProgressData {
  currentModule: number;
  startedAt: number | null;
  completedModules: number[];
  streak: number;
  lastCompleted: string | null;
  totalSessions: number;
  moodBefore: number | null;
  moodAfter: number | null;
}

const KEYS = {
  PROGRESS: 'idgaf_progress',
  JOURNAL: 'idgaf_journal',
  STREAK: 'idgaf_streak',
  SETTINGS: 'idgaf_settings',
};

export function getProgress(): ProgressData {
  if (typeof window === 'undefined') return defaultProgress();
  const raw = localStorage.getItem(KEYS.PROGRESS);
  return raw ? JSON.parse(raw) : defaultProgress();
}

function defaultProgress(): ProgressData {
  return {
    currentModule: 0,
    startedAt: null,
    completedModules: [],
    streak: 0,
    lastCompleted: null,
    totalSessions: 0,
    moodBefore: null,
    moodAfter: null,
  };
}

export function saveProgress(data: Partial<ProgressData>) {
  if (typeof window === 'undefined') return;
  const current = getProgress();
  localStorage.setItem(KEYS.PROGRESS, JSON.stringify({ ...current, ...data }));
}

export function resetProgress() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(KEYS.PROGRESS);
}

export function getJournalEntries(): JournalEntry[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(KEYS.JOURNAL);
  return raw ? JSON.parse(raw) : [];
}

export function saveJournalEntry(entry: Omit<JournalEntry, 'id' | 'date'>) {
  if (typeof window === 'undefined') return;
  const entries = getJournalEntries();
  const newEntry: JournalEntry = {
    ...entry,
    id: Date.now().toString(),
    date: new Date().toISOString(),
  };
  entries.unshift(newEntry);
  localStorage.setItem(KEYS.JOURNAL, JSON.stringify(entries.slice(0, 50)));
  return newEntry;
}

export function deleteJournalEntry(id: string) {
  if (typeof window === 'undefined') return;
  const entries = getJournalEntries().filter((e) => e.id !== id);
  localStorage.setItem(KEYS.JOURNAL, JSON.stringify(entries));
}

export function updateStreak(): number {
  if (typeof window === 'undefined') return 0;
  const progress = getProgress();
  const today = new Date().toDateString();
  const last = progress.lastCompleted;

  let streak = progress.streak || 0;
  if (last !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    if (last === yesterday.toDateString()) {
      streak += 1;
    } else if (last !== today) {
      streak = 1;
    }
    saveProgress({
      streak,
      lastCompleted: today,
      totalSessions: (progress.totalSessions || 0) + 1,
    });
  }
  return streak;
}
