import { Theme } from './store';

export const THEME_PROMPTS: Record<Theme, string[]> = {
  christmas: [
    "what's your favorite holiday memory?",
    "what gift would your past self want?",
    "who made this season brighter?",
    "what tradition means most to you?",
    "what moment made you smile this year?",
    "what are you most grateful for?",
    "what wish do you have for the new year?"
  ],
  birthday: [
    "what made you laugh this year?",
    "what skill did you level up?",
    "what adventure did you have?",
    "what challenged you and made you stronger?",
    "what accomplishment are you proud of?",
    "what made you feel alive?",
    "what are you excited about next year?"
  ],
  hearts: [
    "what does love mean to you?",
    "who brings out the best in you?",
    "what small gesture meant the world?",
    "what moment made your heart full?",
    "what are you grateful to have in your life?",
    "who deserves to hear your love today?",
    "what does home feel like to you?"
  ],
  justbecause: [
    "what made you smile today?",
    "what's one good thing that happened?",
    "what do you appreciate right now?",
    "what's something you never expected?",
    "what brought you joy this week?",
    "what feels effortless in your life?",
    "what does a good day look like to you?"
  ],
  apology: [
    "what do you want them to know?",
    "what do you regret?",
    "what can you do better?",
    "what did they teach you?",
    "what do you value about them?",
    "how can you show you care?",
    "what does forgiveness mean to you?"
  ],
  resilience: [
    "what challenged you recently?",
    "how did you stay strong?",
    "what lesson did you learn?",
    "what made you proud of yourself?",
    "who supported you through it?",
    "what did you discover about yourself?",
    "what are you capable of?"
  ],
  affirming: [
    "what's one thing you did well?",
    "what are you proud of about yourself?",
    "what do you love about who you are?",
    "what makes you unique and special?",
    "what have you overcome?",
    "what do you deserve to hear?",
    "what future are you creating for yourself?"
  ]
};

export function getPromptForThemeAndDay(theme: Theme, day: number): string {
  const prompts = THEME_PROMPTS[theme];
  return prompts[day - 1] || "write something sweet...";
}
