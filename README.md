# boxful

a warm, mobile-first web app that lets you send 7-day gift notes to loved ones (or yourself). each day, a new note unlocks at midnight in the recipient's timezone — like opening a little surprise, one day at a time.

## overview

boxful creates a unique shareable link for every set of gift notes. recipients visit the link and discover one note per day over 7 days. the design is inspired by a cozy, plush aesthetic with soft textures, rounded shapes, and warm color palettes.

each gift includes:
- 7 handwritten notes from sender to recipient
- themed visual experience (affirmation, apology, thank you, just because, and more)
- timezone-aware progressive unlocking — one note per day at midnight
- an 8-day availability window before notes expire
- a unique link that persists independently and never overwrites other gifts

## how to use

### sending a gift
1. visit the home page and tap **create a box**
2. enter your name and the recipient's name
3. choose a theme that fits the occasion
4. write 7 notes — one for each day
5. tap **send** to generate a unique shareable link
6. share the link with your recipient

### receiving a gift
1. open the unique link shared with you
2. day 1's note is available immediately
3. a new note unlocks each day at midnight in your timezone
4. tap any unlocked box to read your note
5. notes remain available for 8 days from the send date

## tech stack

| layer | technology |
|-------|------------|
| frontend | react, vite, tailwind css, shadcn/ui |
| backend | express.js, node.js |
| database | postgresql (neon) with drizzle orm |
| language | typescript (full stack) |
| hosting | replit |

## technologies used

- **react 19** — ui framework
- **vite** — build tool and dev server
- **tailwind css 4** — utility-first styling
- **shadcn/ui** — accessible component library (radix ui primitives)
- **framer motion** — animations and transitions
- **zustand** — lightweight client-side state management
- **wouter** — minimal routing
- **express.js** — backend api server
- **drizzle orm** — type-safe database queries
- **postgresql (neon serverless)** — persistent database storage
- **date-fns / date-fns-tz** — timezone-aware date calculations
- **zod** — runtime data validation
- **react-confetti** — celebration effects
- **lucide-react** — icon library
- **fredoka & nunito** — custom google fonts

## credits

created with warmth by **@itssisterg**

## license

MIT
