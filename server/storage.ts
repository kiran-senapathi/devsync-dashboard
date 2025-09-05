import { type User, type InsertUser, type GitHubCache, type InsertGitHubCache } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Cache methods
  getCacheEntry(key: string): Promise<GitHubCache | undefined>;
  setCacheEntry(entry: InsertGitHubCache): Promise<GitHubCache>;
  deleteCacheEntry(key: string): Promise<void>;
  clearExpiredCache(): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private cache: Map<string, GitHubCache>;

  constructor() {
    this.users = new Map();
    this.cache = new Map();
    
    // Clean expired cache entries every 5 minutes
    setInterval(() => {
      this.clearExpiredCache();
    }, 5 * 60 * 1000);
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

  async getCacheEntry(key: string): Promise<GitHubCache | undefined> {
    const entry = this.cache.get(key);
    if (entry && entry.expiresAt > new Date()) {
      return entry;
    }
    if (entry) {
      this.cache.delete(key);
    }
    return undefined;
  }

  async setCacheEntry(insertEntry: InsertGitHubCache): Promise<GitHubCache> {
    const id = randomUUID();
    const entry: GitHubCache = {
      ...insertEntry,
      id,
      createdAt: new Date(),
      etag: insertEntry.etag || null,
    };
    this.cache.set(insertEntry.key, entry);
    return entry;
  }

  async deleteCacheEntry(key: string): Promise<void> {
    this.cache.delete(key);
  }

  async clearExpiredCache(): Promise<void> {
    const now = new Date();
    const entries = Array.from(this.cache.entries());
    for (const [key, entry] of entries) {
      if (entry.expiresAt <= now) {
        this.cache.delete(key);
      }
    }
  }
}

export const storage = new MemStorage();
