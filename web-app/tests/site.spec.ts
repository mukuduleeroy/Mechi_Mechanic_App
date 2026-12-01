import { expect, test } from "@playwright/test";
import { publicPages, services } from "../src/lib/content";
import { workspacePages } from "../src/lib/workspace-pages";

for (const width of [1920, 1440, 1280, 1024, 768, 430, 390, 360]) {
  test(`homepage fits a ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Help for the road ahead." }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "One app, many services" }),
    ).toBeVisible();
    await expect(
      page.getByRole("img", {
        name: "Mechi Driver dashboard from the iPhone simulator",
      }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    const navigation =
      width <= 820
        ? page.locator(".mobile-menu summary")
        : page.locator(".site-nav summary").filter({ hasText: "Services" });
    await navigation.click();
    const link =
      width <= 820
        ? page
            .getByRole("navigation", { name: "Mobile navigation" })
            .getByRole("link", { name: "Services", exact: true })
        : page.getByRole("link", { name: "All services", exact: true }).first();
    await expect(link).toBeVisible();
    await link.click();
    await expect(
      page.getByRole("heading", { name: "Automotive services", exact: true }),
    ).toBeVisible();
  });
}

test("carousel switches content by keyboard", async ({ page }) => {
  await page.goto("/");
  const next = page.getByRole("button", {
    name: "Put your expertise to work.",
  });
  await next.focus();
  await page.keyboard.press("Enter");
  await expect(next).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByRole("heading", { name: "Put your expertise to work." }),
  ).toBeVisible();
});

test("public routes resolve and unknown routes return 404", async ({
  request,
}) => {
  const paths = [
    ...Object.keys(publicPages),
    ...services.map(({ path }) => path),
    "/login",
    "/register",
  ];
  for (const path of paths)
    expect((await request.get(path)).status(), path).toBe(200);
  expect((await request.get("/unused-page")).status()).toBe(404);
});

test("workspace routes hide private content for signed-out visitors", async ({
  page,
}) => {
  for (const path of Object.keys(workspacePages)) {
    const response = await page.goto(path ? `/app/${path}` : "/app");
    expect(response?.status()).toBe(200);
    await expect(
      page.getByRole("heading", { name: "Sign in to Mechi" }),
    ).toBeVisible();
  }
  expect((await page.goto("/app/unknown"))?.status()).toBe(404);
});

test("registration checks matching passwords before Firebase", async ({
  page,
}) => {
  await page.goto("/register");
  await page
    .getByRole("textbox", { name: "Email" })
    .fill("synthetic@example.invalid");
  await page.getByLabel("Password", { exact: true }).fill("Example1");
  await page.getByLabel("Confirm password").fill("Example2");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(
    page.getByRole("alert").filter({ hasText: "Passwords must match." }),
  ).toHaveText("Passwords must match.");
});
