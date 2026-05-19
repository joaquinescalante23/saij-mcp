/**
 * SAIJ MCP Configuration
 * Supports environment variables for runtime customization.
 */
export const CONFIG = {
  BASE_URL: process.env.SAIJ_BASE_URL || "https://www.saij.gob.ar",
  TIMEOUT: parseInt(process.env.SAIJ_TIMEOUT || "60000", 10),
  RATE_LIMIT: parseInt(process.env.SAIJ_RATE_LIMIT || "10", 10),
  DEFAULT_USER_AGENT: process.env.SAIJ_USER_AGENT || "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  CACHE_TTL_SECONDS: parseInt(process.env.SAIJ_CACHE_TTL || "86400", 10),
  OCR_MIN_TEXT_LENGTH: parseInt(process.env.SAIJ_OCR_MIN_TEXT || "100", 10),
  OCR_MIN_RESULT_LENGTH: parseInt(process.env.SAIJ_OCR_MIN_RESULT || "50", 10),
  MAX_RETRIES: parseInt(process.env.SAIJ_MAX_RETRIES || "3", 10),
};
