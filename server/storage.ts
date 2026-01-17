import { 
  apks, users, type User as SchemaUser,
  type Apk, type InsertApk, type UpdateApkRequest, type ApksQueryParams 
} from "@shared/schema";
import { db } from "./db";
import { eq, like, desc, sql, and } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<SchemaUser | undefined>;
  // APKs
  getApks(params?: ApksQueryParams): Promise<Apk[]>;
  getApk(id: number): Promise<Apk | undefined>;
  createApk(apk: InsertApk): Promise<Apk>;
  updateApk(id: number, updates: UpdateApkRequest): Promise<Apk>;
  deleteApk(id: number): Promise<void>;
  incrementDownloadCount(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<SchemaUser | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user as SchemaUser | undefined;
  }

  async getApks(params?: ApksQueryParams): Promise<Apk[]> {
    let query = db.select().from(apks);
    const conditions = [];

    if (params?.search) {
      conditions.push(like(apks.title, `%${params.search}%`));
    }

    if (params?.category) {
      conditions.push(eq(apks.category, params.category));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    if (params?.sortBy === 'downloads') {
      query = query.orderBy(desc(apks.downloadCount)) as any;
    } else {
      query = query.orderBy(desc(apks.createdAt)) as any;
    }

    return await query;
  }

  async getApk(id: number): Promise<Apk | undefined> {
    const [apk] = await db.select().from(apks).where(eq(apks.id, id));
    return apk;
  }

  async createApk(apk: InsertApk): Promise<Apk> {
    const [newApk] = await db.insert(apks).values(apk).returning();
    return newApk;
  }

  async updateApk(id: number, updates: UpdateApkRequest): Promise<Apk> {
    const [updatedApk] = await db
      .update(apks)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(apks.id, id))
      .returning();
    return updatedApk;
  }

  async deleteApk(id: number): Promise<void> {
    await db.delete(apks).where(eq(apks.id, id));
  }

  async incrementDownloadCount(id: number): Promise<void> {
    await db
      .update(apks)
      .set({ downloadCount: sql`${apks.downloadCount} + 1` })
      .where(eq(apks.id, id));
  }
}

export const storage = new DatabaseStorage();
