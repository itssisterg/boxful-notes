# Boxful Notes

A warm, mobile-first web app that lets you send 7-day gift notes to loved ones (or yourself). Each day, a new note unlocks at midnight in the recipient's timezone. It's like opening a little surprise, one day at a time.

## Overview

Boxful Notes creates a unique shareable link for every set of gift notes. Recipients visit the link and discover one note per day over 7 days. The design is inspired by a cozy, plush aesthetic with soft textures, rounded shapes, and warm color palettes.

Each gift box includes:
- 7 handwritten notes from sender to recipient
- Themed visual experience (affirmation, apology, thank you, just because, and more)
- Timezone-aware progressive unlocking — one note per day at midnight
- An 8-day availability window before notes expire
- A unique link that persists independently and never overwrites other gifts

## How to use

### Sending a gift box
1. Tap **create a box**
2. Enter your name and the recipient's name
3. choose a theme that fits the occasion
4. Write 7 notes — one for each day
5. Tap **send** to generate a unique, and personal shareable link
6. Share the link with your recipient

### Receiving a gift box
1. Open the unique link shared with you
2. Day 1's note is available immediately
3. A new note unlocks each day at midnight in your timezone
4. Tap any unlocked box to read your note
5. Notes remain available for 8 days from the send date

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | react, vite, tailwind css, shadcn/ui |
| Backend | express.js, node.js |
| Database | postgresql (neon) with drizzle orm |
| Language | typescript (full stack) |
| Hosting | replit |

## Technologies

- **React 19** — ui framework
- **Vite** — build tool and dev server
- **Tailwind css 4** — utility-first styling
- **Shadcn/ui** — accessible component library (radix ui primitives)
- **Framer motion** — animations and transitions
- **Zustand** — lightweight client-side state management
- **Wouter** — minimal routing
- **Express.js** — backend api server
- **Drizzle orm** — type-safe database queries
- **Postgresql (neon serverless)** — persistent database storage
- **Date-fns / date-fns-tz** — timezone-aware date calculations
- **Zod** — runtime data validation
- **React-confetti** — celebration effects
- **Lucide-react** — icon library
- **Fredoka & nunito** — custom google fonts

## Credits

Created with warmth by **@itssisterg**

## license

MIT License - Feel free to fork and create your own version of Boxful Notes.
