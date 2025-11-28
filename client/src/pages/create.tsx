import { useState } from "react";
import { useGiftStore } from "@/lib/store";
import { ThemeSelector, THEMES } from "@/components/theme-selector";
import { Box } from "@/components/box";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { CalendarIcon, ChevronRight, ChevronLeft, Gift, Copy, CheckCircle, Globe } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { getPromptForThemeAndDay } from "@/lib/prompts";

// Comprehensive timezones list with cities
const TIMEZONES = [
  "Etc/UTC",
  "Pacific/Midway",
  "Pacific/Honolulu",
  "America/Anchorage",
  "America/Los_Angeles",
  "America/Denver",
  "America/Chicago",
  "America/New_York",
  "America/Caracas",
  "America/Halifax",
  "America/St_Johns",
  "America/Argentina/Buenos_Aires",
  "Atlantic/Azores",
  "Europe/London",
  "Europe/Paris",
  "Europe/Athens",
  "Europe/Moscow",
  "Asia/Dubai",
  "Asia/Karachi",
  "Asia/Kolkata",
  "Asia/Dhaka",
  "Asia/Bangkok",
  "Asia/Shanghai",
  "Asia/Tokyo",
  "Australia/Darwin",
  "Australia/Sydney",
  "Pacific/Noumea",
  "Pacific/Auckland",
  "Pacific/Tongatapu"
];

// Timezone to UTC offset mapping with city examples
const TIMEZONE_OFFSETS: Record<string, { offset: string; city: string }> = {
  "Etc/UTC": { offset: "UTC ±0", city: "UTC" },
  "Pacific/Midway": { offset: "UTC -11", city: "Midway" },
  "Pacific/Honolulu": { offset: "UTC -10", city: "Honolulu" },
  "America/Anchorage": { offset: "UTC -9", city: "Anchorage" },
  "America/Los_Angeles": { offset: "UTC -8", city: "Los Angeles" },
  "America/Denver": { offset: "UTC -7", city: "Denver" },
  "America/Chicago": { offset: "UTC -6", city: "Chicago" },
  "America/New_York": { offset: "UTC -5", city: "New York" },
  "America/Caracas": { offset: "UTC -4", city: "Caracas" },
  "America/Halifax": { offset: "UTC -4", city: "Halifax" },
  "America/St_Johns": { offset: "UTC -3:30", city: "St. John's" },
  "America/Argentina/Buenos_Aires": { offset: "UTC -3", city: "Buenos Aires" },
  "Atlantic/Azores": { offset: "UTC ±0", city: "Azores" },
  "Europe/London": { offset: "UTC ±0", city: "London" },
  "Europe/Paris": { offset: "UTC +1", city: "Paris" },
  "Europe/Athens": { offset: "UTC +2", city: "Athens" },
  "Europe/Moscow": { offset: "UTC +3", city: "Moscow" },
  "Asia/Dubai": { offset: "UTC +4", city: "Dubai" },
  "Asia/Karachi": { offset: "UTC +5", city: "Karachi" },
  "Asia/Kolkata": { offset: "UTC +5:30", city: "India" },
  "Asia/Dhaka": { offset: "UTC +6", city: "Dhaka" },
  "Asia/Bangkok": { offset: "UTC +7", city: "Bangkok" },
  "Asia/Shanghai": { offset: "UTC +8", city: "Shanghai" },
  "Asia/Tokyo": { offset: "UTC +9", city: "Tokyo" },
  "Australia/Darwin": { offset: "UTC +9:30", city: "Darwin" },
  "Australia/Sydney": { offset: "UTC +10", city: "Sydney" },
  "Pacific/Noumea": { offset: "UTC +11", city: "Noumea" },
  "Pacific/Auckland": { offset: "UTC +12", city: "Auckland" },
  "Pacific/Tongatapu": { offset: "UTC +13", city: "Tongatapu" }
};

// Helper to format timezone for display
const formatTimezone = (tz: string) => {
  const tzData = TIMEZONE_OFFSETS[tz];
  if (tzData) {
    return `${tzData.offset} ${tzData.city}`;
  }
  const city = tz.split('/')[1]?.replace(/_/g, ' ') || tz;
  return city;
};

export default function CreatePage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const { currentGift, updateGift, setNote } = useGiftStore();
  const [editingBox, setEditingBox] = useState<number | null>(null);
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  
  const currentThemeNotes = currentGift.notes;

  const handleNext = () => {
    if (step === 1) setStep(2);
    else if (step === 2) setStep(3);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1 as 1 | 2);
  };

  const isStep2Complete = currentGift.notes.every(n => n.content.length > 0);
  const isStep3Complete = currentGift.senderName && currentGift.recipientName && currentGift.recipientEmail && currentGift.timezone;

  const handleFinish = () => {
    updateGift({ isCreated: true, id: Math.random().toString(36).substring(7) });
    // In a real app, this would save to DB and return an ID
    // For now, we just pretend and go to a "success" view in step 3
    setStep(3); // actually stay on step 3 but show success state
  };

  return (
    <div className={`min-h-screen theme-${currentGift.theme} bg-background text-foreground transition-colors duration-500 pb-20`}>
      {/* Header */}
      <header className="sticky top-0 z-10 backdrop-blur-md bg-background/80 border-b p-4 flex items-center justify-between">
        <h1 className="text-xl font-fredoka text-primary">boxful</h1>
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
                <h2 className="text-2xl font-fredoka">choose a vibe</h2>
                <p className="text-muted-foreground">pick a theme for your 7-day unboxing experience.</p>
              </div>

              <ThemeSelector 
                currentTheme={currentGift.theme} 
                onSelect={(t) => updateGift({ theme: t })} 
              />

              <div className="space-y-2 pt-4">
                <Label>when should the fun start?</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal rounded-xl h-12 border-2",
                        !currentGift.startDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {currentGift.startDate ? format(new Date(currentGift.startDate), "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={new Date(currentGift.startDate)}
                      onSelect={(date) => date && updateGift({ startDate: date.toISOString() })}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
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
                <p className="text-muted-foreground">tap each box to hide a secret note.</p>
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

                 <div className="space-y-2">
                  <Label htmlFor="email">their email</Label>
                  <Input 
                    id="email" 
                    type="email"
                    required
                    placeholder="required for notification" 
                    className="rounded-xl border-2"
                    value={currentGift.recipientEmail}
                    onChange={(e) => updateGift({ recipientEmail: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timezone">their timezone</Label>
                  <Select 
                    value={currentGift.timezone} 
                    onValueChange={(val) => updateGift({ timezone: val })}
                  >
                    <SelectTrigger className="rounded-xl border-2 h-10">
                      <SelectValue placeholder="Select timezone" />
                    </SelectTrigger>
                    <SelectContent>
                      {TIMEZONES.map((tz) => (
                        <SelectItem key={tz} value={tz}>
                          {formatTimezone(tz)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-[10px] text-muted-foreground">
                    boxes will unlock at midnight in this timezone
                  </p>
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
                <h2 className="text-3xl font-fredoka text-primary">gift wrapped!</h2>
                <p className="text-muted-foreground">your 7 days of joy are ready to send.</p>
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

              <Button 
                className="w-full rounded-xl h-12 text-lg font-fredoka"
                onClick={() => setLocation(`/gift/${currentGift.id}`)}
              >
                preview gift <ChevronRight className="ml-2" />
              </Button>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* FOOTER NAV */}
      {!currentGift.isCreated && (
        <footer className="fixed bottom-0 inset-x-0 p-6 bg-gradient-to-t from-background via-background to-transparent z-50">
          <div className="max-w-md mx-auto flex gap-4">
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
