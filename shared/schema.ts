import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Gifts - persistent storage for all gift data
export const gifts = pgTable("gifts", {
  id: varchar("id").primaryKey(),
  senderName: text("sender_name").notNull(),
  recipientName: text("recipient_name").notNull(),
  theme: text("theme").notNull(),
  startDate: text("start_date").notNull(), // ISO date string
  timezone: text("timezone").notNull(),
  notes: json("notes").notNull(), // Array of { day, content }
  prompts: json("prompts").notNull(), // Array of { day, prompt }
  createdAt: timestamp("created_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at").notNull(), // 8 days after startDate
});

export const insertGiftSchema = createInsertSchema(gifts)
  .omit({
    id: true,
    createdAt: true,
    expiresAt: true,
  })
  .extend({
    senderName: z.string(),
    recipientName: z.string(),
    theme: z.string(),
    startDate: z.string(),
    timezone: z.string(),
    notes: z.array(z.object({
      day: z.number(),
      content: z.string(),
    })),
    prompts: z.array(z.object({
      day: z.number(),
      prompt: z.string(),
    })),
  });

export type InsertGift = z.infer<typeof insertGiftSchema>;
export type Gift = typeof gifts.$inferSelect;

// Analytics Events - tracks button clicks per unique user
export const analyticsEvents = pgTable("analytics_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: text("session_id").notNull(),
  eventType: text("event_type").notNull(),
  buttonName: text("button_name"),
  theme: text("theme"),
  giftId: text("gift_id"),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const insertAnalyticsEventSchema = createInsertSchema(analyticsEvents)
  .omit({
    id: true,
    timestamp: true,
  })
  .extend({
    sessionId: z.string(),
    eventType: z.string(),
    buttonName: z.string().optional().nullable(),
    theme: z.string().optional().nullable(),
    giftId: z.string().optional().nullable(),
  });

export type InsertAnalyticsEvent = z.infer<typeof insertAnalyticsEventSchema>;
export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;
