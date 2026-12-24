import { expect, test } from "@playwright/test";

test("responsive home artwork loads before hydration", async ({ page }) => {
  await page.route("**/_next/static/**/*.js", route => route.abort());
  await page.goto("/");
  const poster = page.locator(".vm5-poster");
  await expect(poster).toBeVisible();
  await expect(poster).toHaveAttribute("fetchpriority", "high");
  await expect.poll(() => poster.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBeGreaterThan(0);
  expect(await poster.evaluate((node: HTMLImageElement) => node.currentSrc)).toMatch(/optimized\/villa-\d+\.webp$/);
});

test("reduced motion skips WebGL and all six projects remain usable", async ({ page }) => {
  const errors: string[] = [];
  const requests: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("request", request => requests.push(request.url()));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const count = page.locator(".vm5-count");
  for (let i = 1; i <= 6; i++) {
    await expect(count).toHaveText("0" + i + " / 06");
    if (i > 1) await expect(page.locator(".vm5-art svg")).toBeVisible();
    if (i === 6) await expect(page.locator(".vm5-art")).toContainText("CLINIC QUEUE");
    await page.getByRole("button", { name: "Next project", exact: true }).click();
  }
  await expect(count).toHaveText("01 / 06");
  expect(requests.some(url => /villa\.(glb|png)/.test(url))).toBe(false);
  expect(requests.some(url => url.startsWith("https://fonts."))).toBe(false);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
});
