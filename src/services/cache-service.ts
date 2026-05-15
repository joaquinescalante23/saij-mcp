import NodeCache from "node-cache";

/**
 * Intelligent Caching Service for SAIJ API responses.
 * Default TTL: 24 hours (86400 seconds)
 */
export class CacheService {
  private cache: NodeCache;

  constructor(ttlSeconds: number = 86400) {
    this.cache = new NodeCache({
      stdTTL: ttlSeconds,
      checkperiod: ttlSeconds * 0.2,
      useClones: false,
    });
  }

  public get<T>(key: string): T | undefined {
    return this.cache.get<T>(key);
  }

  public set<T>(key: string, value: T): boolean {
    return this.cache.set(key, value);
  }

  public has(key: string): boolean {
    return this.cache.has(key);
  }

  public flush(): void {
    this.cache.flushAll();
  }
}

// Export a singleton instance
export const cacheService = new CacheService();
