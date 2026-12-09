import { expect, test } from "@playwright/test";

test("restores an edited scene after reload", async ({ page }) => {
  const applicationErrors: Error[] = [];
  const consoleErrors: string[] = [];
  page.on("pageerror", (error) => applicationErrors.push(error));
  page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });

  await page.goto("/");
  await expect(page.getByText("ShapeForge")).toBeVisible();
  await expect(page.getByTestId("scene-viewport")).toBeVisible();

  await page.getByRole("button", { name: "Add" }).click();
  await page.getByRole("menuitem", { name: "sphere" }).click();
  await expect(page.getByRole("button", { name: "Sphere 2 Sphere" })).toBeVisible();
  await page.getByRole("button", { name: "Sphere 2 Sphere" }).click();

  await page.getByRole("button", { name: "Dimensions" }).click();
  const radius = page.getByRole("spinbutton").first();
  await radius.fill("2.5");
  await radius.blur();
  await expect(radius).toHaveValue("2.5");

  await page.reload();
  await expect(page.getByRole("button", { name: "Sphere 2 Sphere" })).toBeVisible();
  await page.getByRole("button", { name: "Dimensions" }).click();
  await expect(page.getByRole("spinbutton").first()).toHaveValue("2.5");

  expect(applicationErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
