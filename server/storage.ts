import { type User, type InsertUser, type AnalyticsEvent, type InsertAnalyticsEvent, type Gift, type InsertGift } from "@shared/schema";
import { randomUUID } from "crypto";
import { addDays, parseISO } from "date-fns";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Gift methods
  saveGift(gift: InsertGift): Promise<Gift>;
  getGift(id: string): Promise<Gift | undefined>;
  
  // Analytics methods
  logEvent(event: InsertAnalyticsEvent): Promise<AnalyticsEvent>;
  getThemePopularity(): Promise<{ theme: string; count: number }[]>;
  getButtonClicksByUser(): Promise<{ sessionId: string; buttonName: string; count: number }[]>;
  getButtonClicksAggregate(): Promise<{ buttonName: string; totalClicks: number; uniqueUsers: number }[]>;
  getUniqueUserCount(): Promise<number>;
  getEventStats(): Promise<{ totalEvents: number; uniqueUsers: number; eventsLast24h: number }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private gifts: Map<string, Gift>;
  private events: AnalyticsEvent[] = [];

  constructor() {
    this.users = new Map();
    this.gifts = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async saveGift(insertGift: InsertGift): Promise<Gift> {
    // Generate unique collision-resistant ID server-side
    const id = randomUUID();
    const expiresAt = addDays(parseISO(insertGift.startDate), 8);
    const gift: Gift = {
      id,
      senderName: insertGift.senderName,
      recipientName: insertGift.recipientName,
      theme: insertGift.theme,
      startDate: insertGift.startDate,
      timezone: insertGift.timezone,
      notes: insertGift.notes,
      prompts: insertGift.prompts,
      createdAt: new Date(),
      expiresAt,
    };
    this.gifts.set(gift.id, gift);
    return gift;
  }

  async getGift(id: string): Promise<Gift | undefined> {
    const gift = this.gifts.get(id);
    if (!gift) return undefined;
    
    // Check if expired
    if (new Date() > gift.expiresAt) {
      return undefined;
    }
    
    return gift;
  }

  async logEvent(event: InsertAnalyticsEvent): Promise<AnalyticsEvent> {
    const id = randomUUID();
    const analyticsEvent: AnalyticsEvent = {
      id,
      sessionId: event.sessionId,
      eventType: event.eventType,
      buttonName: event.buttonName || null,
      theme: event.theme || null,
      giftId: event.giftId || null,
      timestamp: new Date(),
    };
    this.events.push(analyticsEvent);
    return analyticsEvent;
  }

  async getThemePopularity(): Promise<{ theme: string; count: number }[]> {
    const themeCounts = new Map<string, number>();
    this.events.forEach((event) => {
      if (event.theme) {
        themeCounts.set(event.theme, (themeCounts.get(event.theme) || 0) + 1);
      }
    });
    return Array.from(themeCounts.entries())
      .map(([theme, count]) => ({ theme, count }))
      .sort((a, b) => b.count - a.count);
  }

  async getButtonClicksByUser(): Promise<{ sessionId: string; buttonName: string; count: number }[]> {
    const clickMap = new Map<string, number>();
    
    this.events.forEach((event) => {
      if (event.buttonName) {
        const key = `${event.sessionId}::${event.buttonName}`;
        clickMap.set(key, (clickMap.get(key) || 0) + 1);
      }
    });

    return Array.from(clickMap.entries())
      .map(([key, count]) => {
        const [sessionId, buttonName] = key.split("::");
        return { sessionId, buttonName, count };
      })
      .sort((a, b) => b.count - a.count);
  }

  async getButtonClicksAggregate(): Promise<{ buttonName: string; totalClicks: number; uniqueUsers: number }[]> {
    const buttonMap = new Map<string, { clicks: number; users: Set<string> }>();

    this.events.forEach((event) => {
      if (event.buttonName) {
        const current = buttonMap.get(event.buttonName) || { clicks: 0, users: new Set() };
        current.clicks += 1;
        current.users.add(event.sessionId);
        buttonMap.set(event.buttonName, current);
      }
    });

    return Array.from(buttonMap.entries())
      .map(([buttonName, data]) => ({
        buttonName,
        totalClicks: data.clicks,
        uniqueUsers: data.users.size,
      }))
      .sort((a, b) => b.totalClicks - a.totalClicks);
  }

  async getUniqueUserCount(): Promise<number> {
    const uniqueUsers = new Set(this.events.map((e) => e.sessionId));
    return uniqueUsers.size;
  }

  async getEventStats(): Promise<{ totalEvents: number; uniqueUsers: number; eventsLast24h: number }> {
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
    const totalEvents = this.events.length;
    const uniqueUsers = await this.getUniqueUserCount();
    const eventsLast24h = this.events.filter(
      (e) => e.timestamp >= oneDayAgo
    ).length;
    
    return { totalEvents, uniqueUsers, eventsLast24h };
  }
}

export const storage = new MemStorage();
