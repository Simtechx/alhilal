import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { routeTree } from "@/routeTree.gen";
import { sitemapStaticPaths, sitemapXML } from "./sitemap";

describe("Public sitemap", () => {
  it("includes every public content page and excludes the sitemap endpoint", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(sitemapStaticPaths(router)).toEqual([
      "/", "/about", "/audio", "/board", "/community", "/contact", "/live", "/salaah",
    ]);
  });

  it("uses the public domain without inventing modification dates", () => {
    const xml = sitemapXML("https://alhilal.masjids.durban", [{ path: "/salaah" }]);
    expect(xml).toContain("<loc>https://alhilal.masjids.durban/salaah</loc>");
    expect(xml).not.toContain("<lastmod>");
  });

  it("rejects external paths", () => {
    expect(() => sitemapXML("https://alhilal.masjids.durban", [{ path: "//example.com" }])).toThrow("Invalid sitemap path");
  });
});