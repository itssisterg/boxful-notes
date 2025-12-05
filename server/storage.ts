import { type User, type InsertUser, type AnalyticsEvent, type InsertAnalyticsEvent } from "@shared/schema";
import { randomUUID } from "crypto";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Analytics methods
  logEvent(event: InsertAnalyticsEvent): Promise<AnalyticsEvent>;
  getThemePopularity(): Promise<{ theme: string; count: number }[]>;
  getButtonClicks(): Promise<{ buttonName: string; count: number }[]>;
  getEventStats(): Promise<{ totalEvents: number; eventsLast24h: number }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private events: AnalyticsEvent[] = [];

  constructor() {
    this.users = new Map();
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

  async logEvent(event: InsertAnalyticsEvent): Promise<AnalyticsEvent> {
    const id = randomUUID();
    const analyticsEvent: AnalyticsEvent = {
      id,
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

  async getButtonClicks(): Promise<{ buttonName: string; count: number }[]> {
    const buttonCounts = new Map<string, number>();
    this.events.forEach((event) => {
      if (event.buttonName) {
        buttonCounts.set(
          event.buttonName,
          (buttonCounts.get(event.buttonName) || 0) + 1,
        );
      }
    });
    return Array.from(buttonCounts.entries())
      .map(([buttonName, count]) => ({ buttonName, count }))
      .sort((a, b) => b.count - a.count);
  }

  async getEventStats(): Promise<{ totalEvents: number; eventsLast24h: number }> {
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
    const totalEvents = this.events.length;
    const eventsLast24h = this.events.filter(
      (e) => e.timestamp >= oneDayAgo
    ).length;
    
    return { totalEvents, eventsLast24h };
  }
}

export const storage = new MemStorage();
