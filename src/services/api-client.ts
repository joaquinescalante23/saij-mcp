import axios, { AxiosInstance, AxiosRequestConfig } from "axios";
import { CONFIG } from "../config.js";

/**
 * Base SAIJ API Client with rate limiting and common headers
 */
export class ApiClient {
  private client: AxiosInstance;
  private lastRequestTime: number = 0;
  private rateLimitDelay: number;

  constructor() {
    this.rateLimitDelay = 1000 / CONFIG.RATE_LIMIT;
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
   * Generic GET request
   */
  public async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.get<T>(url, config);
    return response.data;
  }

  /**
   * Generic POST request
   */
  public async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.post<T>(url, data, config);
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
