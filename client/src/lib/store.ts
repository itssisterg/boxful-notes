import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { addDays, isBefore, startOfDay, parseISO } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';

export type Theme = 'christmas' | 'birthday' | 'hearts' | 'justbecause' | 'apology' | 'resilience' | 'affirming' | 'thankyou' | 'nextyear';

export interface BoxNote {
  day: number; // 1-7
  content: string;
}

export interface Gift {
  id: string;
  senderName: string;
  recipientName: string;
  recipientEmail: string;
  timezone: string; // Timezone string, e.g., 'America/New_York'
  theme: Theme;
  startDate: string; // ISO date string
  notes: BoxNote[];
  prompts?: Array<{ day: number; prompt: string }>;
  isCreated: boolean;
}

interface GiftState {
  currentGift: Gift;
  updateGift: (updates: Partial<Gift>) => void;
  setNote: (day: number, content: string) => void;
  resetGift: () => void;
  getBoxStatus: (day: number, startDate: string, timezone?: string) => 'locked' | 'unlocked' | 'expired' | 'future';
  markBoxOpened: (day: number) => void;
  openedBoxes: number[]; // Track locally which boxes have been "opened" by animation
}

const initialGift: Gift = {
  id: 'demo-gift',
  senderName: '',
  recipientName: '',
  recipientEmail: '',
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, // Default to sender's timezone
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
      
      getBoxStatus: (day, startDateStr, timezone) => {
        // If a timezone is provided, we calculate "today" in that timezone
        const now = new Date();
        const targetTimezone = timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
        
        // We want to know the date in the target timezone
        // toZonedTime returns a Date object that represents the time in that timezone
        const zonedNow = toZonedTime(now, targetTimezone);
        const today = startOfDay(zonedNow);
        
        // Start date is just a string, we assume it starts at midnight of that day in the target timezone
        const startDate = startOfDay(parseISO(startDateStr));
        
        const unlockDate = addDays(startDate, day - 1);
        const expiryDate = addDays(startDate, 8); // Notes available for 8 days total
        
        // If today is AFTER expiry date, note has expired
        if (isBefore(expiryDate, today)) {
          return 'expired';
        }
        
        // If today is BEFORE unlock date, it's locked (future)
        if (isBefore(today, unlockDate)) {
          return 'future';
        }
        
        // It's available and not expired
        return 'unlocked';
      }
    }),
    {
      name: 'boxful-storage',
    }
  )
);
