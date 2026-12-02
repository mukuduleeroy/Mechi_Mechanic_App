import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const output = new URL("../../docs/screenshots/web-app/", import.meta.url);
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const [name, width, height] of [
    ["desktop", 1440, 1000],
    ["mobile", 390, 844],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: "reduce",
    });
    await page.goto("http://localhost:3100");
    await page.getByRole("heading", { level: 1 }).waitFor();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await page.locator("img").evaluateAll(async (images) => {
      for (const image of images) image.loading = "eager";
      await Promise.all(images.map((image) => image.decode()));
    });
    await page.screenshot({
      path: new URL(`homepage-${name}.jpg`, output).pathname,
      fullPage: true,
      quality: 85,
    });
    await page.close();
  }
} finally {
  await browser.close();
}
