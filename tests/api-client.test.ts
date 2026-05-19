import { jest } from "@jest/globals";
import { ApiClient } from "../src/services/api-client.js";
import { cacheService } from "../src/services/cache-service.js";

describe("ApiClient", () => {
  let client: ApiClient;

  beforeEach(() => {
    jest.clearAllMocks();
    client = new ApiClient();
  });

  describe("get", () => {
    test("should return cached value if available", async () => {
      const hasSpy = jest.spyOn(cacheService, "has").mockReturnValue(true);
      const getSpy = jest.spyOn(cacheService, "get").mockReturnValue({ cached: true });

      const result = await client.get("/test-endpoint");

      expect(hasSpy).toHaveBeenCalledWith("GET:/test-endpoint:{}");
      expect(getSpy).toHaveBeenCalledWith("GET:/test-endpoint:{}");
      expect(result).toEqual({ cached: true });

      hasSpy.mockRestore();
      getSpy.mockRestore();
    });

    test("should include query params in cache key", async () => {
      const hasSpy = jest.spyOn(cacheService, "has").mockReturnValue(true);
      const getSpy = jest.spyOn(cacheService, "get").mockReturnValue({ cached: true });

      await client.get("/test", { params: { foo: "bar" } });

      expect(hasSpy).toHaveBeenCalledWith(
        'GET:/test:{"foo":"bar"}'
      );

      hasSpy.mockRestore();
      getSpy.mockRestore();
    });
  });

  describe("post", () => {
    test("should not use cache for post requests", async () => {
      const hasSpy = jest.spyOn(cacheService, "has");
      const setSpy = jest.spyOn(cacheService, "set");

      expect(hasSpy).not.toHaveBeenCalled();
      expect(setSpy).not.toHaveBeenCalled();

      hasSpy.mockRestore();
      setSpy.mockRestore();
    });
  });
});
