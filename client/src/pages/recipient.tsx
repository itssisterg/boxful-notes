import { useEffect, useState } from "react";
import { useGiftStore } from "@/lib/store";
import { THEMES } from "@/components/theme-selector";
import { Box } from "@/components/box";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation, useRoute } from "wouter";
import { differenceInDays, addDays, parseISO, startOfDay } from "date-fns";
import { toZonedTime } from "date-fns-tz";
import { ArrowRight, Clock, X } from "lucide-react";
import Confetti from "react-confetti";
import { useWindowSize } from "react-use";
import { cn } from "@/lib/utils";
import { getOrCreateSessionId } from "@/lib/analytics";
import { Button } from "@/components/ui/button";

export default function RecipientPage() {
  const [match, params] = useRoute("/gift/:id");
  const [, setLocation] = useLocation();
  const { currentGift, updateGift, getBoxStatus, markBoxOpened } = useGiftStore();
  const [openedNote, setOpenedNote] = useState<{ day: number; content: string } | null>(null);
  const { width, height } = useWindowSize();
  const [showConfetti, setShowConfetti] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load gift from database if accessed via link
  useEffect(() => {
    const loadGift = async () => {
      if (params?.id && params.id !== currentGift.id) {
        try {
          const response = await fetch(`/api/gifts/${params.id}`);
          if (response.ok) {
            const giftData = await response.json();
            updateGift({
              id: giftData.id,
              senderName: giftData.senderName,
              recipientName: giftData.recipientName,
              theme: giftData.theme,
              startDate: giftData.startDate,
              timezone: giftData.timezone,
              notes: giftData.notes,
              prompts: giftData.prompts,
              isCreated: true,
            });
          }
        } catch (error) {
          console.error("Failed to load gift:", error);
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };
    loadGift();
  }, [params?.id]);

  // Retrieve theme background
  const themeObj = THEMES.find(t => t.id === currentGift.theme);

  // Validation: If a gift has been created and is not the demo gift, show it
  const isValid = currentGift.isCreated && currentGift.id !== 'demo-gift';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted">
        <div className="animate-pulse">
          <p className="text-muted-foreground">loading your gift...</p>
        </div>
      </div>
    );
  }

  if (!isValid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted p-4 text-center">
        <div className="space-y-4">
          <h1 className="text-2xl font-fredoka">oops...</h1>
          <p className="text-muted-foreground">we couldn't find this gift. it might have expired.</p>
        </div>
      </div>
    );
  }

  const logEvent = async (eventType: string, buttonName?: string) => {
    try {
      const sessionId = getOrCreateSessionId();
      await fetch("/api/analytics/event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, eventType, buttonName, theme: currentGift.theme, giftId: currentGift.id }),
      });
    } catch (error) {
      console.error("Failed to log event:", error);
    }
  };

  const handleBoxClick = (day: number) => {
    const status = getBoxStatus(day, currentGift.startDate, currentGift.timezone);
    if (status === 'unlocked') {
      // Open animation
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
      setOpenedNote({ 
        day, 
        content: currentGift.notes.find(n => n.day === day)?.content || "empty note?" 
      });
      logEvent("note_opened", `open-box-${day}`);
    } else if (status === 'expired') {
      // Show a message that the note has expired
      setOpenedNote({ 
        day, 
        content: "this note has expired. these notes are only available for 8 days from when the gift was sent." 
      });
    }
  };

  // Calculate time remaining for next box if all current are opened? 
  // Or just show general status.
  const now = new Date();
  const targetTimezone = currentGift.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
  const zonedNow = toZonedTime(now, targetTimezone);
  const today = startOfDay(zonedNow);
  const start = startOfDay(parseISO(currentGift.startDate));
  const dayNumber = differenceInDays(today, start) + 1;

  return (
    <div className={`min-h-screen theme-${currentGift.theme} bg-background text-foreground relative overflow-hidden`}>
      {showConfetti && <Confetti width={width} height={height} numberOfPieces={200} recycle={false} />}
      
      {/* Background Texture */}
      <div className="fixed inset-0 opacity-10 pointer-events-none z-0">
        <img src={themeObj?.bg} className="w-full h-full object-cover" alt="" />
      </div>

      {/* Top Navigation */}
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
          <p className="text-sm font-bold tracking-widest text-muted-foreground">a gift for</p>
          <h1 className="text-4xl font-fredoka text-primary mt-1">{currentGift.recipientName}</h1>
          <p className="text-muted-foreground text-sm mt-2">from {currentGift.senderName}</p>
        </motion.div>
      </header>

      <main className="relative z-10 container mx-auto max-w-md p-6 pb-20">
        <div className="grid grid-cols-2 gap-4 auto-rows-fr">
          {/* Hero Box (Today) if available */}
          {/* Actually grid layout 1-7 is better */}
          {/* Let's do a masonry-ish or just a grid. 7 is prime number. 
              Grid of 2: 
              1 2
              3 4
              5 6
              7 (centered)
          */}
          {currentGift.notes.map((note, i) => {
            const status = getBoxStatus(note.day, currentGift.startDate, currentGift.timezone);
            return (
              <div key={note.day} className={cn(
                i === 6 ? "col-span-2 w-1/2 mx-auto" : ""
              )}>
                <Box 
                  day={note.day}
                  status={status}
                  theme={currentGift.theme}
                  onClick={() => handleBoxClick(note.day)}
                />
              </div>
            );
          })}
        </div>

        {/* Footer Message */}
        <div className="mt-12 text-center space-y-3 opacity-60">
          <p className="text-xs font-bold">day {Math.max(1, Math.min(8, dayNumber))} of 7</p>
          <div className="flex items-center justify-center gap-2 text-xs">
             <Clock className="w-3 h-3" />
             <span>next box unlocks at midnight ({currentGift.timezone.split('/')[1]?.replace('_', ' ') || 'local time'})</span>
          </div>
          <p className="text-xs">these notes will only be available for 8 days</p>
          <p className="text-xs opacity-50 mt-4">created with warmth by @itssisterg</p>
        </div>
      </main>

      {/* Note Reveal Modal */}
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
                
                <div className="text-xs text-muted-foreground mb-4 italic">
                  {currentGift.prompts?.find(p => p.day === openedNote.day)?.prompt || "share something meaningful..."}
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
