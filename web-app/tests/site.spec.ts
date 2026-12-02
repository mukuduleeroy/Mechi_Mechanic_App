import { expect, test } from "@playwright/test";
import { publicPages, services } from "../src/lib/content";
import { workspacePages } from "../src/lib/workspace-pages";

const sections = [
  "Header",
  "Hero",
  "Our vision",
  "Services",
  "App showcase",
  "Safety",
  "Mechanics",
  "Support",
  "Footer",
];

for (const width of [1920, 1440, 1280, 1024, 768, 699, 430, 390, 360]) {
  test(`homepage fits the supplied canvas at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      /Car trouble[\s\S]*Help on your terms/,
    );
    expect(
      await page
        .locator("[data-section]")
        .evaluateAll((elements) =>
          elements.map((item) => item.getAttribute("data-section")),
        ),
    ).toEqual(sections);
    await expect(
      page
        .locator("#services")
        .getByText("Image placeholder:", { exact: false }),
    ).toHaveCount(4);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
  });
}

test("the official artwork and existing app routes remain accessible", async ({
  page,
}) => {
  await page.goto("/");
  for (const region of ["header", "footer"]) {
    await expect(
      page.locator(region).getByRole("img", { name: "Mechi", exact: true }),
    ).toBeVisible();
  }
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
    "href",
    /icon\.png/,
  );
  await page.getByRole("link", { name: "Discover Mechi ↗" }).click();
  await expect(page).toHaveURL(/#app-showcase$/);
  await page.getByRole("link", { name: "Become a mechanic ↗" }).click();
  await expect(page).toHaveURL(/\/register\?role=mechanic$/);
  await expect(
    page.getByRole("heading", { name: "Create an account" }),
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

test("section and headline geometry matches mechi-figma-reference.html", async ({
  page,
  context,
}) => {
  const { readFile } = await import("node:fs/promises");
  const html = await readFile(
    __dirname + "/../../mechi-figma-reference.html",
    "utf8",
  );
  const reference = await context.newPage();
  for (const width of [1440, 1024, 390, 360]) {
    for (const tab of [page, reference]) {
      await tab.setViewportSize({ width, height: 900 });
      await tab.goto("/");
    }
    await reference.setContent(
      html.replace(/<link[^>]+fonts.googleapis.com[^>]+>/, "").replace(
        "<style>",
        `<style>
      @font-face{font-family:Inter;src:url("/fonts/Inter.ttf");font-weight:100 900}
      @font-face{font-family:"Irish Grover";src:url("/fonts/IrishGrover-Regular.ttf")}
    `,
      ),
    );
    for (const tab of [page, reference])
      await tab.evaluate(() => document.fonts.ready.then(() => undefined));
    for (const section of sections) {
      const selector = `[data-section="${section}"]`;
      const expected = await reference.locator(selector).boundingBox();
      const actual = await page.locator(selector).boundingBox();
      if (!expected || !actual)
        throw new Error(`Missing ${section} at ${width}px`);
      for (const key of ["x", "y", "width", "height"] as const) {
        expect(
          Math.abs(actual[key] - expected[key]),
          `${width}px ${section} ${key}`,
        ).toBeLessThanOrEqual(1);
      }
    }
    const hero = reference
      .locator('[data-section="Hero"]')
      .getByText("Car trouble.", { exact: false });
    const expected = await hero.boundingBox();
    const actual = await page.getByRole("heading", { level: 1 }).boundingBox();
    expect(expected).not.toBeNull();
    expect(actual).not.toBeNull();
    expect(Math.abs(actual!.height - expected!.height)).toBeLessThanOrEqual(1);
  }
});
