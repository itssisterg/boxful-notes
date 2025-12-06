import { useGiftStore } from "@/lib/store"; // Add import
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Gift } from "lucide-react";

export default function HomePage() {
  const [_, setLocation] = useLocation();
  const { resetGift } = useGiftStore(); // Import store action

  const handleStart = () => {
    resetGift(); // Reset state before starting fresh
    setLocation("/create");
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6 text-center space-y-8 relative overflow-hidden">
      
      {/* Background Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent/10 rounded-full blur-3xl animate-pulse delay-700" />

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="space-y-2 relative z-10"
      >
        <div className="mx-auto w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mb-6 rotate-3">
          <Gift className="w-10 h-10 text-primary" />
        </div>
        <div className="flex items-center justify-center gap-3">
          <h1 className="text-5xl font-fredoka tracking-tight text-primary">boxful</h1>
          <div className="text-xs font-bold px-3 py-1 bg-muted rounded-full text-muted-foreground">
            beta
          </div>
        </div>
        <p className="text-xl text-muted-foreground max-w-xs mx-auto font-nunito">
          send 7 days of notes to someone who means a lot to you... or even yourself.
        </p>
      </motion.div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.8 }}
        className="space-y-4 w-full max-w-xs relative z-10"
      >
        <Button 
          size="lg" 
          className="w-full h-14 text-lg rounded-2xl font-fredoka shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all hover:-translate-y-1"
          onClick={handleStart}
        >
          create your box of notes
        </Button>
        
        <p className="text-xs text-muted-foreground opacity-60">
          simple • thoughtful • warm
        </p>
        <p className="text-xs text-muted-foreground opacity-50 mt-2">
          as boxful is in beta stage, please be patient if you face any issues
        </p>
      </motion.div>

      <footer className="absolute bottom-6 w-full text-center">
        <p className="text-xs text-muted-foreground opacity-50">created by @itssisterg</p>
      </footer>
    </div>
  );
}
