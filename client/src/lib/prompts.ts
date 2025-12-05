import { Theme } from './store';

export const THEME_PROMPTS: Record<Theme, string[]> = {
  christmas: [
    "tell them what makes the holidays special about having them around",
    "share a favorite memory you made together",
    "remind them how much their presence means to you",
    "express gratitude for one thing they did this year",
    "tell them what you admire about their spirit",
    "share why they deserve happiness and joy",
    "wish them warmth and happiness for the new year"
  ],
  birthday: [
    "tell them what makes them so special and unique",
    "share a moment when they made you laugh or smile",
    "express how proud you are of their growth",
    "remind them of their strength and resilience",
    "tell them one thing you love about who they are",
    "share an adventure you're grateful you had with them",
    "wish them a year full of joy and adventure"
  ],
  hearts: [
    "tell them how much they mean to you",
    "share why your heart is grateful for them",
    "express how they've made your life better",
    "remind them of a moment that meant everything",
    "tell them what you love most about them",
    "share how safe and loved they make you feel",
    "express your deepest appreciation for their love"
  ],
  justbecause: [
    "tell them something wonderful you noticed about them",
    "share a reason you're happy they're in your life",
    "express how much their smile means to you",
    "remind them that they deserve all good things",
    "tell them why they're exceptional",
    "share something they do that makes the world brighter",
    "wish them a day as beautiful as they are"
  ],
  apology: [
    "joke about your mishap and laugh it off together",
    "thank them in the most sarcastic but sincere way",
    "playfully remind them why they're stuck with you",
    "tease yourself about what happened but own it",
    "make them smile by acknowledging your ridiculousness",
    "tell them they're too good for putting up with you",
    "joke about how lucky you both are this friendship survived"
  ],
  resilience: [
    "tell them how strong and brave they are",
    "share how they inspire you with their resilience",
    "express pride in how they handled challenges",
    "remind them that they're capable of anything",
    "tell them why you believe in them completely",
    "share how their strength gives you hope",
    "express your admiration for who they're becoming"
  ],
  affirming: [
    "tell yourself what you're most proud of about you",
    "share one thing you did well recently",
    "remind yourself of your unique gifts and talents",
    "express love for the person you're becoming",
    "tell yourself why you deserve kindness and care",
    "share something you overcome that makes you stronger",
    "affirm your worth and all that you bring to the world"
  ],
  thankyou: [
    "express how grateful you are to have them in your life",
    "share a moment this year when they truly showed up for you",
    "tell them what they mean to you in one genuine sentence",
    "share how they've made your year brighter",
    "express appreciation for their support and kindness",
    "tell them why their friendship is a gift",
    "thank them for being exactly who they are"
  ],
  nextyear: [
    "share your excitement about spending more time together",
    "express hope for the adventures you'll have together",
    "tell them what you're looking forward to experiencing with them",
    "share your dreams for the year ahead and how they fit in",
    "express gratitude for their presence and excitement for tomorrow",
    "tell them what makes you most excited to do life with them",
    "share your vision of what the next year could be together"
  ]
};

export function getPromptForThemeAndDay(theme: Theme, day: number): string {
  const prompts = THEME_PROMPTS[theme];
  return prompts[day - 1] || "share something meaningful...";
}
