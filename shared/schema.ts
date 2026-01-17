import { pgTable, text, serial, integer, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";
import { users } from "./models/auth";

// Export auth models
export * from "./models/auth";

export const apks = pgTable("apks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  version: text("version").notNull(),
  category: text("category").notNull(),
  fileUrl: text("file_url").notNull(),
  iconUrl: text("icon_url").notNull(),
  downloadCount: integer("download_count").default(0).notNull(),
  uploaderId: varchar("uploader_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Update User type to include role
export type User = typeof users.$inferSelect & { role: 'admin' | 'user' };

export const apksRelations = relations(apks, ({ one }) => ({
  uploader: one(users, {
    fields: [apks.uploaderId],
    references: [users.id],
  }),
}));

export const insertApkSchema = createInsertSchema(apks).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true, 
  downloadCount: true 
});

export type Apk = typeof apks.$inferSelect;
export type InsertApk = z.infer<typeof insertApkSchema>;

// API Types
export type CreateApkRequest = InsertApk;
export type UpdateApkRequest = Partial<InsertApk>;
export type ApkResponse = Apk;
export type ApksListResponse = Apk[];

export interface ApksQueryParams {
  search?: string;
  category?: string;
  sortBy?: 'downloads' | 'latest';
}
