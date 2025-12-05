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
import thankyouBg from "@assets/generated_images/warm_grateful_plush_fabric_texture.png";
import nextyearBg from "@assets/generated_images/hopeful_together_plush_fabric_texture.png";

export const THEMES: { id: Theme; label: string; bg: string; description: string }[] = [
  { id: 'thankyou', label: 'thank you for being there this year', bg: thankyouBg, description: "gratitude & warmth" },
  { id: 'nextyear', label: "let's do next year together", bg: nextyearBg, description: "hope & togetherness" },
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
    <div className="grid grid-cols-2 gap-4">
      {THEMES.map((theme) => (
        <motion.button
          key={theme.id}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelect(theme.id)}
          className={cn(
            "relative overflow-hidden rounded-xl aspect-[4/3] text-left group transition-all border-2",
            currentTheme === theme.id 
              ? "border-primary ring-2 ring-primary/20 shadow-lg" 
              : "border-transparent hover:border-border opacity-80 hover:opacity-100"
          )}
        >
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

          {/* Label with Highlight Layer */}
          <div className="absolute bottom-0 inset-x-0 p-3">
            <span className="inline-block bg-white/80 backdrop-blur-sm text-primary-foreground px-2 py-1 rounded-md shadow-sm">
              <p className="text-black font-fredoka font-bold text-sm leading-tight">
                {theme.label}
              </p>
            </span>
          </div>
          
          {/* Selected Indicator */}
          {currentTheme === theme.id && (
            <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-1 shadow-sm">
              <div className="w-2 h-2 rounded-full bg-white" />
            </div>
          )}
        </motion.button>
      ))}
    </div>
  );
}
