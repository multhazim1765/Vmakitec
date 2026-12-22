import { expect, test } from "@playwright/test";

test("homepage renders editorial hero, selected work, services, and footer", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toContainText("Websites, apps and AI");
  await expect(page.getByText("01 / SELECTED WORK")).toBeVisible();
  await expect(page.getByText("02 / EXPERTISE")).toBeVisible();
  await expect(page.getByText("03 / THE STUDIO")).toBeVisible();
  await expect(page.getByText("04 / OUR PROCESS")).toBeVisible();
  await expect(page.getByText("05 / TECHNOLOGY")).toBeVisible();
  // No horizontal overflow
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1
  );
  expect(overflow).toBe(false);
});

test("portfolio filter and case study navigation work", async ({ page }) => {
  await page.goto("/portfolio");
  await page.getByRole("tab", { name: "3D Visualization" }).click();
  await expect(page.getByText("VMAKITEC Archviz").first()).toBeVisible();
  await page.getByRole("link", { name: /Read case study/i }).first().click();
  await expect(page).toHaveURL(/\/portfolio\/archviz/);
  await expect(page.locator("h1")).toContainText("VMAKITEC Archviz");
});

test("contact page preselects service from query parameter", async ({ page }) => {
  await page.goto("/contact?service=ai-solutions");
  const select = page.locator("#contact-service");
  await expect(select).toHaveValue("Artificial Intelligence");
});

test("unauthenticated dashboard redirects to sign-in", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/sign-in/);
  await expect(page.locator("h1")).toContainText("Welcome back");
});

test("legacy /login redirects to /sign-in", async ({ page }) => {
  await page.goto("/login");
  await expect(page).toHaveURL(/\/sign-in/);
});
