import { expect, test } from "@playwright/test";

// /now always renders; the markdown body (post slug='now') is optional.
const PUBLIC_ROUTES: Array<{ path: string; mustContain: RegExp | string }> = [
  { path: "/", mustContain: /写代码|读源码/ },
  { path: "/now", mustContain: /最近在做/ },
  { path: "/projects", mustContain: /Projects|项目/i },
  { path: "/writing", mustContain: "Writing" },
  { path: "/admin/login", mustContain: /登录|Admin Studio/ },
];

test.describe("public smoke @P0", () => {
  for (const { path, mustContain } of PUBLIC_ROUTES) {
    test(`GET ${path} returns 200 and contains expected text`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("body")).toContainText(mustContain);
    });
  }

  test("GET /about permanently redirects to /now", async ({ request }) => {
    const r = await request.get("/about", { maxRedirects: 0 });
    expect(r.status()).toBe(308);
    expect(r.headers()["location"]).toMatch(/\/now$/);
  });

  test("GET /feed.xml returns 200 with xml content-type", async ({ request }) => {
    const r = await request.get("/feed.xml");
    expect(r.status()).toBe(200);
    expect(r.headers()["content-type"] ?? "").toMatch(/xml/);
    const body = await r.text();
    expect(body).toMatch(/^<\?xml/);
    expect(body).toContain("<rss");
    expect(body).toContain("<channel>");
  });
});
