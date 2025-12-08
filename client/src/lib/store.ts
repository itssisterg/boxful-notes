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
        
        // Calculate today in the target timezone
        const zonedNow = toZonedTime(now, targetTimezone);
        const today = startOfDay(zonedNow);
        
        // Parse the start date and convert to target timezone for comparison
        const parsedStartDate = parseISO(startDateStr);
        const zonedStartDate = toZonedTime(parsedStartDate, targetTimezone);
        const startDate = startOfDay(zonedStartDate);
        
        // Calculate days passed since start date (0 = start day, 1 = day after, etc.)
        const daysPassed = Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
        
        // Day 1 unlocks on day 0 (start day), Day 2 unlocks on day 1, etc.
        // So note X unlocks when daysPassed >= (X - 1)
        const unlockThreshold = day - 1;
        
        // Notes expire 8 days after start
        const expiryThreshold = 8;
        
        // If more than 8 days have passed, note has expired
        if (daysPassed >= expiryThreshold) {
          return 'expired';
        }
        
        // If not enough days have passed, it's still locked
        if (daysPassed < unlockThreshold) {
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
