import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp } from "drizzle-orm/pg-core";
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

// Analytics Events - tracks button clicks per unique user
export const analyticsEvents = pgTable("analytics_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: text("session_id").notNull(), // Unique identifier per browser/user
  eventType: text("event_type").notNull(), // 'button_click', 'gift_created', 'note_opened', 'gift_shared'
  buttonName: text("button_name"), // e.g., 'create-gift', 'preview', 'open-box-1', 'share-link'
  theme: text("theme"), // e.g., 'christmas', 'birthday', 'thankyou'
  giftId: text("gift_id"), // ID of the gift being interacted with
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
