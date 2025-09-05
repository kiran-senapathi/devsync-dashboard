import { storage } from "../storage";

const CACHE_DURATIONS = {
  user: 30 * 60 * 1000, // 30 minutes
  repos: 15 * 60 * 1000, // 15 minutes
  languages: 2 * 60 * 60 * 1000, // 2 hours
  contributions: 15 * 60 * 1000, // 15 minutes
};

export class CacheService {
  static async get<T>(key: string): Promise<T | null> {
    try {
      const entry = await storage.getCacheEntry(key);
      if (entry) {
        return entry.data as T;
      }
      return null;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  static async set<T>(key: string, data: T, type: keyof typeof CACHE_DURATIONS, etag?: string): Promise<void> {
    try {
      const expiresAt = new Date(Date.now() + CACHE_DURATIONS[type]);
      await storage.setCacheEntry({
        key,
        data: data as any,
        etag: etag || null,
        expiresAt,
      });
    } catch (error) {
      console.error('Cache set error:', error);
    }
  }

  static async getEtag(key: string): Promise<string | null> {
    try {
      const entry = await storage.getCacheEntry(key);
      return entry?.etag || null;
    } catch (error) {
      console.error('Cache getEtag error:', error);
      return null;
    }
  }

  static async delete(key: string): Promise<void> {
    try {
      await storage.deleteCacheEntry(key);
    } catch (error) {
      console.error('Cache delete error:', error);
    }
  }
}
