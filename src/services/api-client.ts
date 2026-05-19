import axios, { AxiosInstance, AxiosRequestConfig } from "axios";
import { CONFIG } from "../config.js";
import { cacheService } from "./cache-service.js";

interface ApiClientRequestConfig extends AxiosRequestConfig {
  cacheTtlSeconds?: number;
  skipCache?: boolean;
}

/**
 * Base SAIJ API Client with rate limiting, common headers, retry with exponential backoff, and intelligent caching
 */
export class ApiClient {
  private client: AxiosInstance;
  private lastRequestTime: number = 0;
  private rateLimitDelay: number;
  private maxRetries: number;

  constructor() {
    this.rateLimitDelay = 1000 / CONFIG.RATE_LIMIT;
    this.maxRetries = CONFIG.MAX_RETRIES;
    this.client = axios.create({
      baseURL: CONFIG.BASE_URL,
      timeout: CONFIG.TIMEOUT,
      headers: {
        "User-Agent": CONFIG.DEFAULT_USER_AGENT,
        "Accept": "application/json, text/plain, */*",
        "Accept-Language": "es-ES,es;q=0.9,en;q=0.8",
        "Origin": CONFIG.BASE_URL,
        "Referer": `${CONFIG.BASE_URL}/`,
      },
    });

    // Simple rate limiting interceptor
    this.client.interceptors.request.use(async (config) => {
      await this.waitForRateLimit();
      return config;
    });
  }

  /**
   * Ensures we respect the rate limit by waiting if necessary
   */
  private async waitForRateLimit(): Promise<void> {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    
    if (timeSinceLastRequest < this.rateLimitDelay) {
      const waitTime = this.rateLimitDelay - timeSinceLastRequest;
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
    
    this.lastRequestTime = Date.now();
  }

  /**
   * Retry with exponential backoff for transient failures
   */
  private async withRetry<T>(fn: () => Promise<T>): Promise<T> {
    let lastError: Error | null = null;
    
    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        
        // Don't retry on client errors (4xx)
        if (axios.isAxiosError(error) && error.response && error.response.status >= 400 && error.response.status < 500) {
          throw error;
        }
        
        if (attempt < this.maxRetries) {
          const delay = Math.min(1000 * Math.pow(2, attempt), 10000);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    
    throw lastError || new Error("Request failed after retries");
  }

  /**
   * Generic GET request with intelligent caching and optional per-call TTL
   */
  public async get<T>(url: string, config?: ApiClientRequestConfig): Promise<T> {
    if (!config?.skipCache) {
      const cacheKey = `GET:${url}:${JSON.stringify(config?.params || {})}`;
      
      if (cacheService.has(cacheKey)) {
        return cacheService.get<T>(cacheKey)!;
      }

      const response = await this.withRetry(() => this.client.get<T>(url, config));
      cacheService.set(cacheKey, response.data, config?.cacheTtlSeconds);
      return response.data;
    }

    const response = await this.withRetry(() => this.client.get<T>(url, config));
    return response.data;
  }

  /**
   * Generic POST request with retry support
   */
  public async post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.withRetry(() => this.client.post<T>(url, data, config));
    return response.data;
  }

  /**
   * Expose the underlying axios instance if needed for advanced usage
   */
  public get instance(): AxiosInstance {
    return this.client;
  }
}

// Export a singleton instance
export const apiClient = new ApiClient();
