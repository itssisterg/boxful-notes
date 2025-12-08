import { useEffect, useState } from "react";
import { useGiftStore, type Theme, type BoxNote } from "@/lib/store";
import { THEMES } from "@/components/theme-selector";
import { Box } from "@/components/box";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation, useRoute } from "wouter";
import { parseISO, startOfDay } from "date-fns";
import { toZonedTime } from "date-fns-tz";
import { Clock, X } from "lucide-react";
import Confetti from "react-confetti";
import { useWindowSize } from "react-use";
import { cn } from "@/lib/utils";
import { getOrCreateSessionId } from "@/lib/analytics";
import { Button } from "@/components/ui/button";

interface GiftData {
  id: string;
  senderName: string;
  recipientName: string;
  theme: Theme;
  startDate: string;
  timezone: string;
  notes: BoxNote[];
  prompts?: Array<{ day: number; prompt: string }>;
}

export default function RecipientPage() {
  const [match, params] = useRoute("/gift/:id");
  const [, setLocation] = useLocation();
  const { getBoxStatus } = useGiftStore();
  
  const [gift, setGift] = useState<GiftData | null>(null);
  const [openedNote, setOpenedNote] = useState<{ day: number; content: string } | null>(null);
  const { width, height } = useWindowSize();
  const [showConfetti, setShowConfetti] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const loadGift = async () => {
      if (!params?.id) {
        setError(true);
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/gifts/${params.id}`);
        if (response.ok) {
          const giftData = await response.json();
          setGift({
            id: giftData.id,
            senderName: giftData.senderName,
            recipientName: giftData.recipientName,
            theme: giftData.theme,
            startDate: giftData.startDate,
            timezone: giftData.timezone,
            notes: giftData.notes,
            prompts: giftData.prompts,
          });
        } else {
          setError(true);
        }
      } catch (err) {
        console.error("Failed to load gift:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    loadGift();
  }, [params?.id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted">
        <div className="animate-pulse">
          <p className="text-muted-foreground">loading your gift...</p>
        </div>
      </div>
    );
  }

  if (error || !gift) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted p-4 text-center">
        <div className="space-y-4">
          <h1 className="text-2xl font-fredoka">oops...</h1>
          <p className="text-muted-foreground">we couldn't find this gift. it might have expired.</p>
        </div>
      </div>
    );
  }

  const themeObj = THEMES.find(t => t.id === gift.theme);

  const logEvent = async (eventType: string, buttonName?: string) => {
    try {
      const sessionId = getOrCreateSessionId();
      await fetch("/api/analytics/event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, eventType, buttonName, theme: gift.theme, giftId: gift.id }),
      });
    } catch (err) {
      console.error("Failed to log event:", err);
    }
  };

  const handleBoxClick = (day: number) => {
    const status = getBoxStatus(day, gift.startDate, gift.timezone);
    if (status === 'unlocked') {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
      setOpenedNote({ 
        day, 
        content: gift.notes.find(n => n.day === day)?.content || "empty note?" 
      });
      logEvent("note_opened", `open-box-${day}`);
    } else if (status === 'expired') {
      setOpenedNote({ 
        day, 
        content: "this note has expired. these notes are only available for 8 days from when the gift was sent." 
      });
    }
  };

  const now = new Date();
  const targetTimezone = gift.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
  const zonedNow = toZonedTime(now, targetTimezone);
  const today = startOfDay(zonedNow);
  const parsedStartDate = parseISO(gift.startDate);
  const zonedStartDate = toZonedTime(parsedStartDate, targetTimezone);
  const start = startOfDay(zonedStartDate);
  const dayNumber = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  return (
    <div className={`min-h-screen theme-${gift.theme} bg-background text-foreground relative overflow-hidden`}>
      {showConfetti && <Confetti width={width} height={height} numberOfPieces={200} recycle={false} />}
      
      <div className="fixed inset-0 opacity-10 pointer-events-none z-0">
        <img src={themeObj?.bg} className="w-full h-full object-cover" alt="" />
      </div>

      <header className="sticky top-0 z-20 backdrop-blur-md bg-background/80 border-b p-4 flex items-center">
        <Button 
          variant="ghost" 
          className="text-xl font-fredoka text-primary hover:bg-transparent"
          onClick={() => setLocation("/")}
          data-testid="button-boxful-home"
        >
          boxful
        </Button>
      </header>

      <header className="relative z-10 p-6 text-center space-y-2 pt-12">
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <p className="text-sm font-bold tracking-widest text-muted-foreground">a box for</p>
          <h1 className="text-4xl font-fredoka text-primary mt-1">{gift.recipientName}</h1>
          <p className="text-muted-foreground text-sm mt-2">from {gift.senderName}</p>
        </motion.div>
      </header>

      <main className="relative z-10 container mx-auto max-w-md p-6 pb-20">
        <div className="grid grid-cols-2 gap-4 auto-rows-fr">
          {gift.notes.map((note, i) => {
            const status = getBoxStatus(note.day, gift.startDate, gift.timezone);
            return (
              <div key={note.day} className={cn(
                i === 6 ? "col-span-2 w-1/2 mx-auto" : ""
              )}>
                <Box 
                  day={note.day}
                  status={status}
                  theme={gift.theme}
                  onClick={() => handleBoxClick(note.day)}
                />
              </div>
            );
          })}
        </div>

        <div className="mt-12 text-center space-y-3 opacity-60">
          <p className="text-xs font-bold">day {Math.max(1, Math.min(8, dayNumber))} of 7</p>
          <div className="flex items-center justify-center gap-2 text-xs">
             <Clock className="w-3 h-3" />
             <span>next box unlocks at midnight ({gift.timezone.split('/')[1]?.replace('_', ' ') || 'local time'})</span>
          </div>
          <p className="text-xs">these notes will only be available for 8 days</p>
          <p className="text-xs opacity-50 mt-4">created with warmth by @itssisterg</p>
        </div>
      </main>

      <Dialog open={!!openedNote} onOpenChange={(open) => !open && setOpenedNote(null)}>
        <DialogContent className="border-0 bg-transparent shadow-none p-0 flex items-center justify-center min-h-[400px]">
          <AnimatePresence>
            {openedNote && (
              <motion.div
                initial={{ scale: 0, rotate: -10 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 10 }}
                className="bg-card w-[300px] min-h-[300px] rounded-3xl shadow-2xl border-4 border-primary p-8 flex flex-col items-center text-center relative"
              >
                <button
                  onClick={() => setOpenedNote(null)}
                  className="absolute -top-3 -right-3 bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                  data-testid="button-close-note"
                >
                  <X className="w-5 h-5" />
                </button>
                
                <div className="absolute -top-6 bg-primary text-primary-foreground px-4 py-1 rounded-full font-fredoka text-xl shadow-lg">
                  day {openedNote.day}
                </div>
                
                <div className="flex-1 flex items-center justify-center font-fredoka text-2xl leading-relaxed text-primary-foreground/80" style={{ color: 'var(--primary)' }}>
                  {openedNote.content}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    </div>
  );
}
