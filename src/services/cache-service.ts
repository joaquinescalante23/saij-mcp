import NodeCache from "node-cache";
import { CONFIG } from "../config.js";

/**
 * Intelligent Caching Service for SAIJ API responses.
 * Default TTL: 24 hours (86400 seconds) or from SAIJ_CACHE_TTL env var.
 */
export class CacheService {
  private cache: NodeCache;

  constructor(ttlSeconds: number = CONFIG.CACHE_TTL_SECONDS) {
    this.cache = new NodeCache({
      stdTTL: ttlSeconds,
      checkperiod: ttlSeconds * 0.2,
      useClones: false,
    });
  }

  public get<T>(key: string): T | undefined {
    return this.cache.get<T>(key);
  }

  public set<T>(key: string, value: T, ttlSeconds?: number): boolean {
    if (ttlSeconds !== undefined) {
      return this.cache.set(key, value, ttlSeconds);
    }
    return this.cache.set(key, value);
  }

  public has(key: string): boolean {
    return this.cache.has(key);
  }

  public flush(): void {
    this.cache.flushAll();
  }

  public del(key: string): boolean {
    return this.cache.del(key) > 0;
  }
}

// Export a singleton instance
export const cacheService = new CacheService();
