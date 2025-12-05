import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Gift, Theme } from '@/lib/store';
import { Lock, Check } from 'lucide-react';

interface BoxProps {
  day: number;
  status: 'locked' | 'unlocked' | 'opened' | 'future' | 'filled' | 'empty' | 'expired';
  theme: Theme;
  onClick?: () => void;
  note?: string; // For sender view preview or recipient view
  isSenderView?: boolean; // If true, behaves like an editor trigger
}

export function Box({ day, status, theme, onClick, isSenderView = false }: BoxProps) {
  
  return (
    <motion.div
      whileHover={status === 'unlocked' || isSenderView ? { scale: 1.05, rotate: 1 } : {}}
      whileTap={status === 'unlocked' || isSenderView ? { scale: 0.95 } : {}}
      className={cn(
        "relative aspect-square rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all duration-300 shadow-sm border-2",
        // Theme specific base styles are handled by parent wrapper class, but we can add specific overrides here if needed
        status === 'locked' || status === 'future' 
          ? "bg-muted text-muted-foreground border-muted-foreground/20 grayscale opacity-80" 
          : "bg-card border-primary/30",
        status === 'expired' && "bg-muted/50 text-muted-foreground border-muted-foreground/30 opacity-70",
        status === 'unlocked' && !isSenderView && "ring-4 ring-primary/20 animate-pulse border-primary shadow-lg shadow-primary/10",
        status === 'opened' && "opacity-60 grayscale-[0.5] border-dashed",
        isSenderView && "hover:border-primary hover:shadow-md bg-white/80"
      )}
      onClick={onClick}
    >
      {/* Box Number */}
      <span className={cn(
        "text-4xl font-fredoka font-bold mb-1",
        status === 'unlocked' ? "text-primary" : "text-muted-foreground/50"
      )}>
        {day}
      </span>

      {/* Status Icon/Text */}
      <div className="text-xs font-nunito font-bold text-center px-2">
        {status === 'future' && !isSenderView && (
          <div className="flex items-center gap-1 justify-center">
            <Lock className="w-3 h-3" />
            <span>soon</span>
          </div>
        )}
        
        {status === 'unlocked' && !isSenderView && (
          <span className="text-primary">open me!</span>
        )}

        {status === 'opened' && (
          <span className="text-muted-foreground">opened</span>
        )}

        {status === 'expired' && !isSenderView && (
          <span className="text-muted-foreground">expired</span>
        )}

        {isSenderView && (
          <span className={cn(
            "text-[10px] uppercase tracking-wider",
            status === 'filled' ? "text-green-500" : "text-muted-foreground"
          )}>
            {status === 'filled' ? 'written' : 'empty'}
          </span>
        )}
      </div>

      {/* Sender View Indicator */}
      {isSenderView && status === 'filled' && (
        <div className="absolute top-2 right-2 bg-green-100 text-green-600 rounded-full p-1">
          <Check className="w-3 h-3" />
        </div>
      )}

    </motion.div>
  );
}
