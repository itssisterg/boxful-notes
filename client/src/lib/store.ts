import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { addDays, isBefore, startOfDay, parseISO } from 'date-fns';

export type Theme = 'christmas' | 'birthday' | 'hearts' | 'justbecause' | 'apology' | 'resilience';

export interface BoxNote {
  day: number; // 1-7
  content: string;
}

export interface Gift {
  id: string;
  senderName: string;
  recipientName: string;
  recipientEmail: string;
  theme: Theme;
  startDate: string; // ISO date string
  notes: BoxNote[];
  isCreated: boolean;
}

interface GiftState {
  currentGift: Gift;
  updateGift: (updates: Partial<Gift>) => void;
  setNote: (day: number, content: string) => void;
  resetGift: () => void;
  getBoxStatus: (day: number, startDate: string) => 'locked' | 'unlocked' | 'opened' | 'future';
  markBoxOpened: (day: number) => void;
  openedBoxes: number[]; // Track locally which boxes have been "opened" by animation
}

const initialGift: Gift = {
  id: 'demo-gift',
  senderName: '',
  recipientName: '',
  recipientEmail: '',
  theme: 'justbecause',
  startDate: new Date().toISOString(),
  notes: Array.from({ length: 7 }, (_, i) => ({ day: i + 1, content: '' })),
  isCreated: false,
};

export const useGiftStore = create<GiftState>()(
  persist(
    (set, get) => ({
      currentGift: initialGift,
      openedBoxes: [],
      
      updateGift: (updates) => set((state) => ({
        currentGift: { ...state.currentGift, ...updates }
      })),
      
      setNote: (day, content) => set((state) => ({
        currentGift: {
          ...state.currentGift,
          notes: state.currentGift.notes.map(n => 
            n.day === day ? { ...n, content: content.slice(0, 100) } : n
          )
        }
      })),
      
      resetGift: () => set({ currentGift: initialGift, openedBoxes: [] }),
      
      markBoxOpened: (day) => set((state) => ({
        openedBoxes: [...state.openedBoxes, day]
      })),
      
      getBoxStatus: (day, startDateStr) => {
        const { openedBoxes } = get();
        if (openedBoxes.includes(day)) return 'opened';

        const today = startOfDay(new Date());
        const startDate = startOfDay(parseISO(startDateStr));
        const unlockDate = addDays(startDate, day - 1);
        
        // If today is after or equal to unlock date, it's unlocked
        // But wait, the requirement says: "Only current day's box is unlocked... missed days stack up"
        // Actually requirement: "Only current day's box is unlocked... Missed days stack up - if they skip day 3, both day 3 and 4 are available on day 4"
        // So anything in the past + today is unlocked.
        
        if (isBefore(today, unlockDate)) {
          return 'future';
        }
        
        // It's available. Is it opened? checked at start.
        return 'unlocked';
      }
    }),
    {
      name: 'boxful-storage',
    }
  )
);
