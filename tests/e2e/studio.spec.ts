import { expect, test } from "@playwright/test";

test("application loads without runtime errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(message.text());
    }
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "ASCII Motion Studio" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Upload a photograph/ })).toBeVisible();
  expect(errors).toEqual([]);
});

test("effect selector and playback controls are present", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("radio", { name: "Digital Rain" })).toBeVisible();
  await page.getByRole("radio", { name: "Glitch" }).check();
  await expect(page.getByRole("radio", { name: "Glitch" })).toBeChecked();
  await expect(page.getByRole("button", { name: "Play animation" })).toBeDisabled();
});

test("mobile layout does not overflow horizontally", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
