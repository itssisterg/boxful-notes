import { type User, type InsertUser, type AnalyticsEvent, type InsertAnalyticsEvent, type Gift, type InsertGift, users, gifts, analyticsEvents } from "@shared/schema";
import { db } from "./db";
import { eq, sql, desc, gte } from "drizzle-orm";
import { randomUUID } from "crypto";
import { addDays, parseISO } from "date-fns";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  saveGift(gift: InsertGift): Promise<Gift>;
  getGift(id: string): Promise<Gift | undefined>;
  
  logEvent(event: InsertAnalyticsEvent): Promise<AnalyticsEvent>;
  getThemePopularity(): Promise<{ theme: string; count: number }[]>;
  getButtonClicksByUser(): Promise<{ sessionId: string; buttonName: string; count: number }[]>;
  getButtonClicksAggregate(): Promise<{ buttonName: string; totalClicks: number; uniqueUsers: number }[]>;
  getUniqueUserCount(): Promise<number>;
  getEventStats(): Promise<{ totalEvents: number; uniqueUsers: number; eventsLast24h: number }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async saveGift(insertGift: InsertGift): Promise<Gift> {
    const id = randomUUID();
    const expiresAt = addDays(parseISO(insertGift.startDate), 8);
    
    const [gift] = await db.insert(gifts).values({
      id,
      senderName: insertGift.senderName,
      recipientName: insertGift.recipientName,
      theme: insertGift.theme,
      startDate: insertGift.startDate,
      timezone: insertGift.timezone,
      notes: insertGift.notes,
      prompts: insertGift.prompts,
      expiresAt,
    }).returning();
    
    return gift;
  }

  async getGift(id: string): Promise<Gift | undefined> {
    const [gift] = await db.select().from(gifts).where(eq(gifts.id, id));
    
    if (!gift) return undefined;
    
    if (new Date() > gift.expiresAt) {
      return undefined;
    }
    
    return gift;
  }

  async logEvent(event: InsertAnalyticsEvent): Promise<AnalyticsEvent> {
    const [analyticsEvent] = await db.insert(analyticsEvents).values({
      sessionId: event.sessionId,
      eventType: event.eventType,
      buttonName: event.buttonName || null,
      theme: event.theme || null,
      giftId: event.giftId || null,
    }).returning();
    
    return analyticsEvent;
  }

  async getThemePopularity(): Promise<{ theme: string; count: number }[]> {
    const result = await db
      .select({
        theme: analyticsEvents.theme,
        count: sql<number>`count(*)::int`,
      })
      .from(analyticsEvents)
      .where(sql`${analyticsEvents.theme} is not null`)
      .groupBy(analyticsEvents.theme)
      .orderBy(desc(sql`count(*)`));
    
    return result.map(r => ({ theme: r.theme!, count: r.count }));
  }

  async getButtonClicksByUser(): Promise<{ sessionId: string; buttonName: string; count: number }[]> {
    const result = await db
      .select({
        sessionId: analyticsEvents.sessionId,
        buttonName: analyticsEvents.buttonName,
        count: sql<number>`count(*)::int`,
      })
      .from(analyticsEvents)
      .where(sql`${analyticsEvents.buttonName} is not null`)
      .groupBy(analyticsEvents.sessionId, analyticsEvents.buttonName)
      .orderBy(desc(sql`count(*)`));
    
    return result.map(r => ({ 
      sessionId: r.sessionId, 
      buttonName: r.buttonName!, 
      count: r.count 
    }));
  }

  async getButtonClicksAggregate(): Promise<{ buttonName: string; totalClicks: number; uniqueUsers: number }[]> {
    const result = await db
      .select({
        buttonName: analyticsEvents.buttonName,
        totalClicks: sql<number>`count(*)::int`,
        uniqueUsers: sql<number>`count(distinct ${analyticsEvents.sessionId})::int`,
      })
      .from(analyticsEvents)
      .where(sql`${analyticsEvents.buttonName} is not null`)
      .groupBy(analyticsEvents.buttonName)
      .orderBy(desc(sql`count(*)`));
    
    return result.map(r => ({ 
      buttonName: r.buttonName!, 
      totalClicks: r.totalClicks, 
      uniqueUsers: r.uniqueUsers 
    }));
  }

  async getUniqueUserCount(): Promise<number> {
    const [result] = await db
      .select({
        count: sql<number>`count(distinct ${analyticsEvents.sessionId})::int`,
      })
      .from(analyticsEvents);
    
    return result?.count || 0;
  }

  async getEventStats(): Promise<{ totalEvents: number; uniqueUsers: number; eventsLast24h: number }> {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    const [stats] = await db
      .select({
        totalEvents: sql<number>`count(*)::int`,
        uniqueUsers: sql<number>`count(distinct ${analyticsEvents.sessionId})::int`,
      })
      .from(analyticsEvents);
    
    const [last24h] = await db
      .select({
        count: sql<number>`count(*)::int`,
      })
      .from(analyticsEvents)
      .where(gte(analyticsEvents.timestamp, oneDayAgo));
    
    return {
      totalEvents: stats?.totalEvents || 0,
      uniqueUsers: stats?.uniqueUsers || 0,
      eventsLast24h: last24h?.count || 0,
    };
  }
}

export const storage = new DatabaseStorage();
