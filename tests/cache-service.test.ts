import { cacheService } from "../src/services/cache-service.js";

describe("CacheService", () => {
  beforeEach(() => {
    cacheService.flush();
  });

  test("should set and get values", () => {
    cacheService.set("test-key", { foo: "bar" });
    expect(cacheService.get("test-key")).toEqual({ foo: "bar" });
  });

  test("should report if key exists", () => {
    cacheService.set("test-key", 123);
    expect(cacheService.has("test-key")).toBe(true);
    expect(cacheService.has("non-existent")).toBe(false);
  });

  test("should return undefined for non-existent keys", () => {
    expect(cacheService.get("missing")).toBeUndefined();
  });

  test("flush should clear all keys", () => {
    cacheService.set("k1", 1);
    cacheService.set("k2", 2);
    cacheService.flush();
    expect(cacheService.has("k1")).toBe(false);
    expect(cacheService.has("k2")).toBe(false);
  });
});
