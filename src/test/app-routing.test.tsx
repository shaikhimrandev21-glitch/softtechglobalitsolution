import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it, vi } from "vitest";

// Routing tests do not need a real MongoDB connection or TLS certificate.
vi.mock("@/lib/mongo-storage.server", () => ({
  cloudStorageEnabled: false,
  assertStorageConfigured: vi.fn(),
  mongoCollectionName: vi.fn(),
  readCloudRows: vi.fn(),
  replaceCloudRows: vi.fn(),
}));

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({
      routeTree,
      context: { queryClient: new QueryClient() },
    });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});
