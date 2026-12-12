import { chromium } from "playwright";
import assert from "node:assert/strict";
import data from "./src/data/portfolio.json" with { type: "json" };
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  page.setDefaultTimeout(45000);
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 200));
  });
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.goto(process.env.BASE_URL || "http://127.0.0.1:3000");
  await page.locator("canvas,.flat").first().waitFor();
  await page.locator("h1").waitFor();
  await page.waitForTimeout(2400);
  console.log("Canvas count", await page.locator("canvas").count());
  await page.screenshot({ path: "NextHome.jpg" });
  await page.mouse.move(600, 460);
  assert.equal(await page.locator("main > section").count(), 5);
  const top = await page
    .locator("h1")
    .evaluate((el) => el.getBoundingClientRect().top);
  await page.mouse.wheel(0, 125);
  await page.waitForFunction(() => scrollY > 0);
  await page.waitForTimeout(350);
  const offset = await page.evaluate(() => scrollY);
  assert.ok(offset > 0 && offset < 250);
  assert.ok(
    Math.abs(
      top -
        (await page
          .locator("h1")
          .evaluate((el) => el.getBoundingClientRect().top)) -
        offset,
    ) < 3,
  );
  await page.mouse.wheel(0, -125);
  await page.waitForFunction(() => scrollY === 0);
  await button("Player Room").click();
  await page.waitForFunction(
    () =>
      Math.abs(
        document.querySelector("#locker").getBoundingClientRect().top - 80,
      ) < 2,
  );
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "PlayerRoom.jpg" });
  await page.getByRole("button", { name: /Education/ }).click();
  await page.getByText(/BSc/).waitFor();
  await button("Back to player room").click();
  await button("Scoreboard").click();
  await page.locator("nav").getByRole("button", {name:"Contact"}).click();
  await button("Volleyball Court").click();
  await button("Academic").click();
  assert.equal(await page.locator(".cards button").count(), 2);
  await page.locator(".cards button").first().click();
  await page.getByRole("heading", { name: "LostLink" }).waitFor();
  await page.keyboard.press("Control+Shift+A");
  const password = page.locator("input[type=password]");
  await password.fill("invalid");
  await password.press("Enter");
  await page
    .locator("dialog [role=status]")
    .filter({ hasText: /Incorrect|Set PORTFOLIO/ })
    .waitFor();
  await page.keyboard.press("Escape");
  await page.route("**/api/portfolio", (r) =>
    r.fulfill({ json: { data, write: false } }),
  );
  await page.keyboard.press("Control+Shift+E");
  await password.fill("preview");
  await password.press("Enter");
  await page.locator(".cm-content").waitFor();
  const sample = structuredClone(data);
  sample.projects = [{ ...sample.projects[0], name: "New entry" }];
  await page.locator("input[type=file]").setInputFiles({
    name: "portfolio.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(sample)),
  });
  await page
    .getByText(/New entry/)
    .first()
    .waitFor({ state: "attached", timeout: 3000 })
    .catch(() => {});
  await button("Format JSON").click();
  await page.evaluate(() => {
    Object.defineProperty(window, "showSaveFilePicker", { value: undefined });
  });
  const down = page.waitForEvent("download");
  await button("Download JSON").click();
  assert.equal((await down).suggestedFilename(), "portfolio.json");
  await button("Preview locally").click();
  await button("Cancel").click();
  await button("Volleyball Court").click();
  await page
    .locator("#court")
    .getByRole("button", { name: "All", exact: true })
    .click();
  await page.getByText("New entry").waitFor();
  await page.keyboard.press("Control+Shift+A");
  assert.equal(await password.inputValue(), "");
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator(".flat").waitFor();
  await button("Home").click();
  assert.ok(
    await page.evaluate(
      () => document.querySelector("section").scrollWidth <= innerWidth,
    ),
  );
  await page.mouse.move(180, 370);
  await page.mouse.wheel(0, 150);
  await page.waitForFunction(() => scrollY > 0 && scrollY < 300);
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.reload();
  await page.locator(".flat").waitFor();
  assert.deepEqual(errors, []);
  console.log("Arena browser checks passed");
} finally {
  await browser.close();
}
