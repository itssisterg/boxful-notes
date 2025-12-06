import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertAnalyticsEventSchema, insertGiftSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Gift endpoints
  
  // Save a gift - server generates unique ID
  app.post("/api/gifts", async (req, res) => {
    try {
      const validated = insertGiftSchema.parse(req.body);
      const gift = await storage.saveGift(validated);
      res.status(201).json(gift);
    } catch (error) {
      console.error("Error saving gift:", error);
      res.status(400).json({ error: "Invalid gift data" });
    }
  });

  // Fetch a gift by ID
  app.get("/api/gifts/:id", async (req, res) => {
    try {
      const gift = await storage.getGift(req.params.id);
      if (!gift) {
        return res.status(404).json({ error: "Gift not found" });
      }
      res.json(gift);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch gift" });
    }
  });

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

  // Get button clicks per user per button
  app.get("/api/analytics/buttons/user", async (req, res) => {
    try {
      const buttonClicks = await storage.getButtonClicksByUser();
      res.json(buttonClicks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch button data" });
    }
  });

  // Get aggregated button click statistics with unique user counts
  app.get("/api/analytics/buttons/aggregate", async (req, res) => {
    try {
      const buttons = await storage.getButtonClicksAggregate();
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
