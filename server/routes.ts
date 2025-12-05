import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertAnalyticsEventSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Analytics endpoints
  
  // Log an event (button click, gift creation, etc.)
  app.post("/api/analytics/event", async (req, res) => {
    try {
      const validated = insertAnalyticsEventSchema.parse(req.body);
      const event = await storage.logEvent(validated);
      res.json(event);
    } catch (error) {
      res.status(400).json({ error: "Invalid event data" });
    }
  });

  // Get theme popularity
  app.get("/api/analytics/themes", async (req, res) => {
    try {
      const themes = await storage.getThemePopularity();
      res.json(themes);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch theme data" });
    }
  });

  // Get button click statistics
  app.get("/api/analytics/buttons", async (req, res) => {
    try {
      const buttons = await storage.getButtonClicks();
      res.json(buttons);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch button data" });
    }
  });

  // Get overall event statistics
  app.get("/api/analytics/stats", async (req, res) => {
    try {
      const stats = await storage.getEventStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch statistics" });
    }
  });

  return httpServer;
}
