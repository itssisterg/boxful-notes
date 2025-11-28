import { cn } from "@/lib/utils";
import { Theme } from "@/lib/store";
import { motion } from "framer-motion";

// Import generated assets
import xmasBg from "@assets/generated_images/soft_plush_fabric_texture_for_christmas_theme.png";
import bdayBg from "@assets/generated_images/soft_plush_fabric_texture_for_birthday_theme.png";
import heartsBg from "@assets/generated_images/soft_plush_fabric_texture_for_hearts_theme.png";
import justBg from "@assets/generated_images/soft_plush_fabric_texture_for_just_because_theme.png";
import apologyBg from "@assets/generated_images/soft_plush_fabric_texture_for_apology_theme.png";
import resilienceBg from "@assets/generated_images/soft_plush_fabric_texture_for_resilience_theme.png";
import affirmingBg from "@assets/generated_images/soft_plush_fabric_texture_for_affirming_myself_theme.png";

export const THEMES: { id: Theme; label: string; bg: string; description: string }[] = [
  { id: 'christmas', label: 'merry merry christmas', bg: xmasBg, description: "festive & warm" },
  { id: 'birthday', label: "wow you're getting old", bg: bdayBg, description: "confetti & cake" },
  { id: 'hearts', label: 'hearts hearts hearts', bg: heartsBg, description: "love & fuzz" },
  { id: 'justbecause', label: 'just because', bg: justBg, description: "sunny & sweet" },
  { id: 'apology', label: 'thanks for not blocking me', bg: apologyBg, description: "peace & quiet" },
  { id: 'resilience', label: 'got through another week', bg: resilienceBg, description: "growth & calm" },
  { id: 'affirming', label: 'affirming myself', bg: affirmingBg, description: "self-love & care" },
];

interface ThemeSelectorProps {
  currentTheme: Theme;
  onSelect: (theme: Theme) => void;
}

export function ThemeSelector({ currentTheme, onSelect }: ThemeSelectorProps) {
  return (
    <div className="grid grid-cols-2 gap-6">
      {THEMES.map((theme) => (
        <motion.button
          key={theme.id}
          whileHover={{ scale: 1.05, rotateY: -5 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelect(theme.id)}
          className={cn(
            "relative group transition-all focus:outline-none",
            currentTheme === theme.id 
              ? "ring-2 ring-primary/40 drop-shadow-lg" 
              : "opacity-85 hover:opacity-100"
          )}
          style={{ perspective: '1000px' }}
        >
          {/* Gift Box Container with 3D effect */}
          <div className="relative aspect-square">
            {/* Box Shadow for depth */}
            <div className="absolute inset-0 bg-black/10 rounded-2xl blur-lg transform translate-y-2 group-hover:translate-y-1 transition-transform" />
            
            {/* Main Box */}
            <div className="absolute inset-0 rounded-2xl overflow-hidden border-2 border-primary/20 bg-gradient-to-br from-white/40 to-white/10 backdrop-blur-sm">
              {/* Background Image */}
              <img 
                src={theme.bg} 
                alt={theme.label}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              
              {/* Overlay */}
              <div className={cn(
                "absolute inset-0 bg-black/10 transition-colors",
                currentTheme === theme.id ? "bg-black/20" : "group-hover:bg-black/0"
              )} />

              {/* Ribbon/Bow at Top (vertical stripe) */}
              <div className={cn(
                "absolute top-0 left-1/2 transform -translate-x-1/2 w-8 h-full bg-gradient-to-b transition-all",
                currentTheme === theme.id
                  ? "from-primary via-primary/80 to-transparent opacity-90"
                  : "from-primary/70 via-primary/50 to-transparent opacity-60 group-hover:opacity-80"
              )} />

              {/* Bow knot at top center */}
              <div className={cn(
                "absolute top-2 left-1/2 transform -translate-x-1/2 w-6 h-4 rounded-full shadow-md transition-all",
                currentTheme === theme.id
                  ? "bg-primary"
                  : "bg-primary/60 group-hover:bg-primary/80"
              )}>
                {/* Bow shine */}
                <div className="absolute inset-0.5 rounded-full bg-white/20" />
              </div>

              {/* Ribbon left wing */}
              <div className={cn(
                "absolute top-6 left-1/4 w-3 h-3 rounded-full shadow-sm transition-all",
                currentTheme === theme.id ? "bg-primary/80" : "bg-primary/50 group-hover:bg-primary/70"
              )} />

              {/* Ribbon right wing */}
              <div className={cn(
                "absolute top-6 right-1/4 w-3 h-3 rounded-full shadow-sm transition-all",
                currentTheme === theme.id ? "bg-primary/80" : "bg-primary/50 group-hover:bg-primary/70"
              )} />
            </div>
          </div>

          {/* Label with Highlight Layer */}
          <div className="absolute bottom-0 inset-x-0 p-3 pointer-events-none">
            <span className="inline-block bg-white/80 backdrop-blur-sm text-primary-foreground px-2 py-1 rounded-md shadow-sm">
              <p className="text-black font-fredoka font-bold text-sm leading-tight">
                {theme.label}
              </p>
            </span>
          </div>
          
          {/* Selected Indicator */}
          {currentTheme === theme.id && (
            <div className="absolute -top-3 -right-3 bg-primary text-primary-foreground rounded-full p-2 shadow-lg z-10">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
          )}
        </motion.button>
      ))}
    </div>
  );
}
