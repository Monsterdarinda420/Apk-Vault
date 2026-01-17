import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);
  
  // Setup Object Storage
  registerObjectStorageRoutes(app);

  // Admin check middleware
  const isAdmin = async (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const user = await storage.getUser(req.user.claims.sub);
    if (user?.role !== 'admin') {
      return res.status(403).json({ message: "Forbidden: Admin access only" });
    }
    next();
  };

  // === APK Routes ===

  // List APKs
  app.get(api.apks.list.path, async (req, res) => {
    try {
      const params = api.apks.list.input?.parse(req.query);
      const apks = await storage.getApks(params);
      res.json(apks);
    } catch (error) {
       res.status(500).json({ message: "Failed to fetch APKs" });
    }
  });

  // Get single APK
  app.get(api.apks.get.path, async (req, res) => {
    const apk = await storage.getApk(Number(req.params.id));
    if (!apk) {
      return res.status(404).json({ message: 'APK not found' });
    }
    res.json(apk);
  });

  // Create APK (Protected - Admin Only)
  app.post(api.apks.create.path, isAdmin, async (req, res) => {
    try {
      const input = api.apks.create.input.parse(req.body);
      const user = req.user as any;
      
      // Add uploader ID
      const apkData = { ...input, uploaderId: user.claims.sub };
      
      const apk = await storage.createApk(apkData);
      res.status(201).json(apk);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Update APK (Protected - Admin Only)
  app.put(api.apks.update.path, isAdmin, async (req, res) => {
    try {
      const input = api.apks.update.input.parse(req.body);
      const apk = await storage.updateApk(Number(req.params.id), input);
      if (!apk) {
        return res.status(404).json({ message: 'APK not found' });
      }
      res.json(apk);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Delete APK (Protected - Admin Only)
  app.delete(api.apks.delete.path, isAdmin, async (req, res) => {
    await storage.deleteApk(Number(req.params.id));
    res.status(204).send();
  });

  // Increment download count
  app.post(api.apks.download.path, async (req, res) => {
    await storage.incrementDownloadCount(Number(req.params.id));
    res.json({ success: true });
  });

  return httpServer;
}

// Seed function
async function seedDatabase() {
  const existingApks = await storage.getApks();
  if (existingApks.length === 0) {
    const dummyApks = [
      {
        title: "Photo Editor Pro",
        description: "Powerful photo editor with filters and effects.",
        version: "1.0.0",
        category: "Photography",
        fileUrl: "https://example.com/apk1",
        iconUrl: "https://placehold.co/100x100?text=Photo",
      },
      {
        title: "Speed Racer",
        description: "High speed racing game with 3D graphics.",
        version: "2.1.0",
        category: "Games",
        fileUrl: "https://example.com/apk2",
        iconUrl: "https://placehold.co/100x100?text=Race",
      },
      {
        title: "Notes Simple",
        description: "Simple note taking app for daily tasks.",
        version: "1.2.5",
        category: "Productivity",
        fileUrl: "https://example.com/apk3",
        iconUrl: "https://placehold.co/100x100?text=Note",
      }
    ];

    for (const apk of dummyApks) {
       // We can't really set uploaderId without a real user, so we leave it null or undefined if allowed
       // schema says uploaderId references users.id, but it's nullable in my schema definition (I didn't add .notNull())
       await storage.createApk(apk);
    }
  }
}

// Call seed (in a real app, maybe trigger this via a specific route or check on startup)
// For now, we can just let it be.
seedDatabase().catch(console.error);
