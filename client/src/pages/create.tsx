import { useState } from "react";
import { useGiftStore } from "@/lib/store";
import { ThemeSelector, THEMES } from "@/components/theme-selector";
import { Box } from "@/components/box";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format, startOfDay, isBefore } from "date-fns";
import { ChevronRight, ChevronLeft, Gift, Copy, CheckCircle, CalendarIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { getPromptForThemeAndDay } from "@/lib/prompts";
import { getOrCreateSessionId } from "@/lib/analytics";
import { THEME_PROMPTS } from "@/lib/prompts";

const logEvent = async (eventType: string, buttonName?: string, theme?: string, giftId?: string) => {
  try {
    const sessionId = getOrCreateSessionId();
    await fetch("/api/analytics/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, eventType, buttonName, theme, giftId }),
    });
  } catch (error) {
    console.error("Failed to log event:", error);
  }
};

const saveGift = async (gift: any) => {
  try {
    const response = await fetch("/api/gifts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(gift),
    });
    return response.ok;
  } catch (error) {
    console.error("Failed to save gift:", error);
    return false;
  }
};

export default function CreatePage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const { currentGift, updateGift, setNote } = useGiftStore();
  const [editingBox, setEditingBox] = useState<number | null>(null);
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const [dateError, setDateError] = useState<string>("");
  
  const currentThemeNotes = currentGift.notes;

  const handleNext = () => {
    if (step === 1) setStep(2);
    else if (step === 2) setStep(3);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1 as 1 | 2);
  };

  const handleDateSelect = (date: Date | undefined) => {
    if (!date) return;
    
    const today = startOfDay(new Date());
    const selectedDate = startOfDay(date);
    
    if (isBefore(selectedDate, today)) {
      setDateError("date must be today or later");
      return;
    }
    
    setDateError("");
    updateGift({ startDate: date.toISOString() });
  };

  const isStep2Complete = currentGift.notes.every(n => n.content.length > 0);
  const isStep3Complete = currentGift.senderName && currentGift.recipientName;

  const handleFinish = async () => {
    try {
      // Generate prompts for all 7 days
      const prompts = Array.from({ length: 7 }, (_, i) => ({
        day: i + 1,
        prompt: getPromptForThemeAndDay(currentGift.theme as any, i + 1),
      }));

      // Save gift to database - server generates unique ID
      const response = await fetch("/api/gifts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName: currentGift.senderName,
          recipientName: currentGift.recipientName,
          theme: currentGift.theme,
          startDate: currentGift.startDate,
          timezone: currentGift.timezone,
          notes: currentGift.notes,
          prompts: prompts,
        }),
      });
      
      if (!response.ok) {
        throw new Error("Failed to save gift");
      }
      
      const savedGift = await response.json();
      const giftId = savedGift.id;
      
      // Update store with returned ID
      updateGift({ isCreated: true, id: giftId });
      
      // Log event with returned ID
      await logEvent("gift_created", "create-gift", currentGift.theme, giftId);
      setStep(3);
    } catch (error) {
      console.error("Error finishing gift creation:", error);
      toast({
        title: "oops",
        description: "something went wrong while saving your gift",
        variant: "destructive",
      });
    }
  };

  return (
    <div className={`min-h-screen theme-${currentGift.theme} bg-background text-foreground transition-colors duration-500 pb-20`}>
      {/* Header */}
      <header className="sticky top-0 z-10 backdrop-blur-md bg-background/80 border-b p-4 flex items-center justify-between">
        <Button 
          variant="ghost" 
          className="text-xl font-fredoka text-primary hover:bg-transparent p-0"
          onClick={() => setLocation("/create")}
          data-testid="button-boxful-home"
        >
          boxful
        </Button>
        <div className="text-xs font-bold px-3 py-1 bg-muted rounded-full">
          step {step} of 3
        </div>
      </header>

      <main className="container mx-auto max-w-md p-6 space-y-8">
        <AnimatePresence mode="wait">
          
          {/* STEP 1: THEME & DATE */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <h2 className="text-2xl font-fredoka">choose a theme</h2>
                <p className="text-muted-foreground">pick the theme for the 7-day unboxing experience.</p>
              </div>

              <ThemeSelector 
                currentTheme={currentGift.theme} 
                onSelect={(t) => updateGift({ theme: t })} 
              />

              <div className="space-y-2 pt-4">
                <Label className="text-sm">when should your box be sent?</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal rounded-xl h-12 border-2",
                        !currentGift.startDate && "text-muted-foreground",
                        dateError && "border-red-500"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {currentGift.startDate ? format(new Date(currentGift.startDate), "dd/MM/yyyy") : <span>pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={currentGift.startDate ? new Date(currentGift.startDate) : undefined}
                      onSelect={handleDateSelect}
                      disabled={(date) => isBefore(date, startOfDay(new Date()))}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                {dateError && (
                  <p className="text-xs text-red-500 font-medium">{dateError}</p>
                )}
              </div>
            </motion.div>
          )}

          {/* STEP 2: BOXES */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <h2 className="text-2xl font-fredoka">fill the boxes</h2>
                <p className="text-muted-foreground">tap each box to hide a secret note. your recipient will receive one note each day in the same order.</p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {currentGift.notes.map((note) => (
                  <Box 
                    key={note.day}
                    day={note.day}
                    theme={currentGift.theme}
                    status={note.content ? 'filled' : 'empty'}
                    isSenderView={true}
                    onClick={() => setEditingBox(note.day)}
                  />
                ))}
              </div>
              
              {!isStep2Complete && (
                <p className="text-sm text-center text-muted-foreground bg-muted/50 p-2 rounded-lg">
                  fill all 7 boxes to continue!
                </p>
              )}
            </motion.div>
          )}

          {/* STEP 3: DETAILS & SEND */}
          {step === 3 && !currentGift.isCreated && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <h2 className="text-2xl font-fredoka">almost there</h2>
                <p className="text-muted-foreground">who is this lucky person?</p>
              </div>

              <div className="space-y-4 bg-card p-6 rounded-2xl shadow-sm border-2">
                <div className="space-y-2">
                  <Label htmlFor="sender">from</Label>
                  <Input 
                    id="sender" 
                    placeholder="your name" 
                    className="rounded-xl border-2"
                    value={currentGift.senderName}
                    onChange={(e) => updateGift({ senderName: e.target.value })}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="recipient">to</Label>
                  <Input 
                    id="recipient" 
                    placeholder="their name" 
                    className="rounded-xl border-2"
                    value={currentGift.recipientName}
                    onChange={(e) => updateGift({ recipientName: e.target.value })}
                  />
                </div>
              </div>
            </motion.div>
          )}
          
          {/* SUCCESS STATE */}
          {step === 3 && currentGift.isCreated && (
             <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8 text-center py-8"
            >
              <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Gift className="w-12 h-12" />
              </div>
              
              <div className="space-y-2">
                <h2 className="text-3xl font-fredoka text-primary">your box of notes are wrapped!</h2>
                <p className="text-muted-foreground">now for the magical part...</p>
                <p className="text-xs text-muted-foreground/60 mt-2">created with care by @itssisterg</p>
              </div>

              <div className="bg-card p-4 rounded-2xl border-2 border-dashed border-primary/30 space-y-4">
                <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">share this link</p>
                <div className="flex items-center gap-2 bg-muted p-3 rounded-xl">
                  <code className="flex-1 text-xs overflow-hidden text-ellipsis whitespace-nowrap font-mono select-all">
                    {window.location.origin}/gift/{currentGift.id}
                  </code>
                  <Button size="icon" variant="ghost" onClick={() => {
                    const url = `${window.location.origin}/gift/${currentGift.id}`;
                    navigator.clipboard.writeText(url).then(() => {
                       toast({
                         title: "copied!",
                         description: "link copied to clipboard",
                         duration: 2000,
                       });
                    }).catch(() => {
                       toast({
                         title: "oops",
                         description: "couldn't copy automatically",
                         variant: "destructive",
                       });
                    });
                  }}>
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                <Button 
                  className="w-full rounded-xl h-12 text-lg font-fredoka"
                  onClick={() => setLocation(`/gift/${currentGift.id}`)}
                  data-testid="button-preview-gift"
                >
                  preview <ChevronRight className="ml-2" />
                </Button>
                
                <Button 
                  variant="outline"
                  className="w-full rounded-xl h-12 text-lg font-fredoka border-2"
                  onClick={() => setLocation("/")}
                  data-testid="button-create-another"
                >
                  create another box of notes
                </Button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* FOOTER NAV */}
      {!currentGift.isCreated && (
        <footer className="fixed bottom-0 inset-x-0 p-6 bg-gradient-to-t from-background via-background to-transparent z-50">
          <div className="max-w-md mx-auto space-y-3">
            <div className="flex gap-4">
              {step > 1 && (
                <Button 
                  variant="outline" 
                  className="rounded-xl h-14 w-14 border-2 bg-background"
                  onClick={handleBack}
                >
                  <ChevronLeft className="w-6 h-6" />
                </Button>
              )}
              
              <Button 
                className="flex-1 rounded-xl h-14 text-lg font-fredoka shadow-lg shadow-primary/20 cursor-pointer active:scale-95 transition-transform"
                onClick={step === 3 ? handleFinish : handleNext}
                disabled={
                  (step === 2 && !isStep2Complete) || 
                  (step === 3 && !isStep3Complete)
                }
              >
                {step === 3 ? "wrap it up" : "next"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground opacity-50 text-center">created by @itssisterg</p>
          </div>
        </footer>
      )}

      {/* NOTE EDITOR DIALOG */}
      <Dialog open={editingBox !== null} onOpenChange={(open) => !open && setEditingBox(null)}>
        <DialogContent className="rounded-2xl sm:max-w-md top-[20%] translate-y-0">
          <DialogHeader>
            <DialogTitle className="font-fredoka text-xl text-center">
              day {editingBox} note
            </DialogTitle>
            <DialogDescription className="text-center">
              {editingBox ? getPromptForThemeAndDay(currentGift.theme, editingBox) : "what do you want to say?"}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <Textarea
              placeholder={editingBox ? getPromptForThemeAndDay(currentGift.theme, editingBox) : "write something sweet..."}
              className="resize-none rounded-xl border-2 p-4 text-lg min-h-[120px] font-nunito focus-visible:ring-primary"
              maxLength={100}
              value={editingBox ? currentGift.notes[editingBox - 1].content : ''}
              onChange={(e) => editingBox && setNote(editingBox, e.target.value)}
            />
            <div className="flex justify-end text-xs font-bold text-muted-foreground">
              {editingBox ? currentGift.notes[editingBox - 1].content.length : 0}/100
            </div>
          </div>

          <DialogFooter>
            <Button 
              className="w-full rounded-xl h-12 font-fredoka" 
              onClick={() => setEditingBox(null)}
            >
              done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
