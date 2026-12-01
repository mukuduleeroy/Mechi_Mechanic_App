import { expect, test } from "@playwright/test";

test("verified Firebase user can enrol and load both Mechi workspaces", async ({
  page,
  request,
}) => {
  test.skip(
    process.env.MECHI_WEB_EMULATOR_E2E !== "true",
    "Requires the local Firebase Auth emulator and Mechi API.",
  );
  test.setTimeout(60_000);
  const email = `mechi-web-${crypto.randomUUID()}@example.invalid`;
  const password = "Example1234!";
  const emulator = "http://localhost:9099";

  await page.goto("/register?role=driver");
  await page.getByRole("textbox", { name: "Email" }).fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel("Confirm password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(
    page.getByRole("heading", { name: "Verify your email" }),
  ).toBeVisible();

  const codes = await request.get(
    `${emulator}/emulator/v1/projects/demo-mechi-dev/oobCodes`,
  );
  expect(codes.ok()).toBeTruthy();
  const { oobCodes } = (await codes.json()) as {
    oobCodes: { email: string; oobCode: string }[];
  };
  const verification = oobCodes.find((entry) => entry.email === email);
  expect(verification).toBeDefined();
  const verified = await request.post(
    `${emulator}/identitytoolkit.googleapis.com/v1/accounts:update?key=demo-key`,
    {
      data: { oobCode: verification?.oobCode },
    },
  );
  expect(verified.ok()).toBeTruthy();
  await page.getByRole("button", { name: "Check verification" }).click();
  await expect(
    page.getByRole("heading", { name: "Set up your Driver profile" }),
  ).toBeVisible();
  await page.getByLabel("First name").fill("Website");
  await page.getByLabel("Last name").fill("Fixture");
  await page.getByRole("button", { name: "Create role profile" }).click();
  await expect(page.getByText("Welcome, Website.")).toBeVisible();
  await page.getByRole("link", { name: "Manage vehicles" }).click();
  await expect(
    page.getByText("You have no registered vehicles."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Add a vehicle" }).click();
  await page.getByLabel("Make").fill("Toyota");
  await page.getByLabel("Model").fill("Corolla");
  await page.getByLabel("Year").fill("2018");
  await page.getByLabel("Registration").fill("TEST WEB");
  await page.getByLabel("Colour").fill("Silver");
  await page.getByRole("button", { name: "Save vehicle" }).click();
  await expect(page.getByText("Toyota Corolla · 2018")).toBeVisible();

  await page.goto("/app/mechanic");
  await expect(
    page.getByRole("heading", { name: "Set up your Mechanic profile" }),
  ).toBeVisible();
  await page.getByLabel("Display name").fill("Website Fixture Workshop");
  await page.getByRole("button", { name: "Create role profile" }).click();
  await expect(page.getByText(/Website Fixture Workshop/)).toBeVisible();
  await page.getByRole("link", { name: "Mechanic onboarding" }).click();
  await expect(page.getByText("No qualifications added.")).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(
    page.getByRole("heading", { name: "Sign in to Mechi" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Sign in", exact: true }).click();
  await page.getByRole("textbox", { name: "Email" }).fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(
    page.getByRole("heading", { name: "Choose your workspace" }),
  ).toBeVisible();
});
