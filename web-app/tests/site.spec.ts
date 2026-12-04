import { expect, test } from "@playwright/test";
import { publicPages, services } from "../src/lib/content";
import { workspacePages } from "../src/lib/workspace-pages";

const sections = ["top", "app", "how", "mechanics", "safety"];

for (const width of [1920, 1440, 1280, 1024, 768, 430, 390, 360]) {
  test(`homepage fits the Motion Edition at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mechi");
    expect(
      await page
        .locator("main > section[id]")
        .evaluateAll((nodes) => nodes.map((node) => node.id)),
    ).toEqual(sections);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await expect(page.locator(".motion-service")).toHaveCount(0);
  });
}

test("mobile navigation and role switching use real Mechi screens", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(
    page.locator("header").getByRole("img", { name: "Mechi", exact: true }),
  ).toBeVisible();
  await page.locator(".figma-hero-menu summary").click();
  await page
    .getByRole("navigation", { name: "Mobile navigation" })
    .getByRole("link", { name: "Services", exact: true })
    .click();
  await expect(page).toHaveURL(/\/services$/);
  await page.goto("/");
  await page.getByRole("link", { name: "Download the App" }).click();
  await expect(page).toHaveURL(/#app$/);
  const showcase = page.locator("#app");
  const mechanic = showcase.getByRole("button", {
    name: "Mechanic",
    exact: true,
  });
  await mechanic.focus();
  await page.keyboard.press("Enter");
  await expect(mechanic).toHaveAttribute("aria-pressed", "true");
  await expect(
    showcase.getByRole("heading", { name: "Your skills. Your business." }),
  ).toBeVisible();
  await showcase.getByRole("button", { name: "Next app screen" }).click();
  const screen = showcase.getByRole("img", {
    name: "Mechi Professional verification",
  });
  await screen.scrollIntoViewIfNeeded();
  await expect(screen).toBeVisible();
  await expect
    .poll(() =>
      screen.evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBeGreaterThan(0);
  await page
    .locator("#mechanics")
    .getByRole("link", { name: "Join as a mechanic" })
    .click();
  await expect(page).toHaveURL(/register\?role=mechanic$/);
});

test("the desktop story follows scroll and reduced motion retains manual controls", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const steps = page.locator("[data-story-step]");
  await expect(steps).toHaveCount(7);
  await steps
    .nth(5)
    .evaluate((element) => element.scrollIntoView({ block: "center" }));
  await expect(page.locator(".motion-map")).toHaveAttribute("data-step", "6");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.locator(".motion-map")).toHaveAttribute("data-step", "7");
  await expect(
    page.getByRole("button", { name: "Next", exact: true }),
  ).toBeDisabled();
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

test("motion-enabled scrolling updates the map and animates device positions", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const stage = page.locator(".motion-stage");
  const driver = stage.locator(".device-driver");
  const initial = await driver.evaluate(
    (element) => getComputedStyle(element).transform,
  );
  await stage.getByRole("button", { name: "Driver", exact: true }).click();
  await expect(stage).toHaveAttribute("data-mode", "driver");
  await expect
    .poll(() =>
      driver.evaluate((element) => getComputedStyle(element).transform),
    )
    .not.toBe(initial);
  await page
    .locator("[data-story-step]")
    .nth(5)
    .evaluate((element) =>
      element.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  await expect(page.locator(".motion-map")).toHaveAttribute("data-step", "6");
  await expect
    .poll(() =>
      page
        .locator(".motion-route")
        .evaluate((path) =>
          Number.parseFloat(getComputedStyle(path).strokeDashoffset),
        ),
    )
    .toBe(0);
});

test("linked public pages share the transparent branding, navigation and footer", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/services/breakdown-assistance");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Breakdown assistance",
  );
  const header = page.locator("header.motion-nav");
  await expect(header).toHaveAttribute("data-scrolled", "true");
  await expect(
    header.getByRole("img", { name: "Mechi", exact: true }),
  ).toHaveAttribute("src", /mechi-symbol\.png/);
  await header.getByRole("button", { name: "Menu", exact: true }).click();
  await header.getByRole("link", { name: "Mechanics", exact: true }).click();
  await expect(page).toHaveURL(/\/mechanics$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Mechi for mechanics",
  );
  const footer = page.locator("footer.motion-footer");
  await footer.getByRole("link", { name: "Privacy", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Privacy");
  await page
    .locator("header")
    .getByRole("link", { name: "Mechi home" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mechi");
});

test("desktop hero uses the approved Figma geometry and artwork", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1442, height: 900 });
  await page.goto("/");
  const measurements = {
    "29:3": [70, 37, 105, 97],
    "20:93": [520, 40, 680, 21],
    "20:99": [1144, 29, 250, 60],
    "20:95": [48, 128, 1346, 463],
    "25:6": [681, 210, 761, 507],
    "20:96": [610, 697, 870, 60],
    "20:97": [68, 560, 450, 58],
    "20:98": [68, 620, 450, 37],
  };
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  for (const [id, expected] of Object.entries(measurements)) {
    const box = await page.locator(`[data-node-id="${id}"]`).boundingBox();
    expect(box).not.toBeNull();
    for (const [index, position] of [
      box!.x,
      box!.y,
      box!.width,
      box!.height,
    ].entries()) {
      expect(Math.abs(position - expected[index]), id).toBeLessThanOrEqual(2);
    }
  }
  const photo = page.getByRole("img", {
    name: "Mechanic inspecting an SUV engine",
  });
  await expect
    .poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
  const fontSize = await page.getByRole("heading", { level: 1 }).evaluate(
    (element) => Number.parseFloat(getComputedStyle(element).fontSize),
  );
  expect(fontSize).toBeCloseTo(350, 2);
  await expect(page.locator("header")).toHaveCount(1);

  for (const cta of [
    page.getByRole("link", { name: "Download the App" }),
    page.getByRole("link", { name: "Safety and verification" }),
  ]) {
    await expect(cta).toHaveCSS("background-color", "rgb(34, 35, 46)");
    await expect(cta).toHaveCSS("color", "rgb(223, 225, 233)");
    await expect(cta).toHaveCSS("font-family", /Joan/);
  }
  await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("font-family", /Inter/);
  await expect(page.getByText("Help on your terms.")).toHaveCSS("font-family", /Joan/);
});
