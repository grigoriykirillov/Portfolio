import { messages } from "../../src/locales";
import { test, expect } from "@playwright/test";

for (const width of [375, 1440]) {
  test("portfolio at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/");
    await page.getByText("push_back").click();
    await expect(page.locator("figcaption")).toContainText("6 / 12");
    await page.getByText("pop_front").click();
    await page.getByLabel("Reset").click();
    await page.getByLabel("Switch theme").click();
    await page.getByLabel("Switch language").click();
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await page.getByText(messages(true).home.viewProjects).click();
    await expect(page).toHaveURL(/#projects$/);
  });
}

test("combined pointer stays over the horizontal segment", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Pause animation").click();
  const push = page.getByRole("button", { name: /push_back/ });
  for (let i = 0; i < 7; i++) await push.click();
  await page.evaluate(() => document.fonts.ready);
  for (let i = 0; i < 12; i++) {
    await expect
      .poll(() =>
        page.getByText("head/tail", { exact: true }).evaluate(
          (el, slot) => {
            const box = (el as SVGTextElement).getBBox();
            const path = el.parentElement!.querySelector("path")!;
            const end = path.getPointAtLength(path.getTotalLength());
            const angle = ((slot + 0.5) * Math.PI) / 6;
            const circle = el.parentElement!.querySelector("circle")!;
            return (
              Math.abs(
                Number(circle.getAttribute("cx")) -
                  (320 + 199 * Math.cos(angle)),
              ) < 0.01 &&
              Math.abs(
                Number(circle.getAttribute("cy")) -
                  (201 + 199 * 0.63 * Math.sin(angle)),
              ) < 0.01 &&
              box.y >= 0 &&
              box.x >= 0 &&
              box.x + box.width <= 640 &&
              box.x >= end.x - 106 &&
              box.x + box.width <= end.x &&
              box.y + box.height < end.y
            );
          },
          (7 + i) % 12,
        ),
      )
      .toBe(true);
    await push.click();
  }
});

test("project cells select and collapse", async ({ page }) => {
  await page.goto("/#projects");
  const first = page.getByRole("button", { name: /0.*ValStore/ });
  await first.click();
  await expect(page.locator("article a")).toHaveCount(1);
  await page.getByRole("slider").fill("600");
  await expect(page.locator("output")).toContainText("A, B, C, D, E");
  await page.getByRole("button", { name: /1.*CircularBuffer/ }).click();
  await expect(page.locator("article a")).toHaveCount(1);
  for (let i = 1; i <= 4; i++)
    await page.getByRole("button", { name: "Pixel " + i, exact: true }).click();
  const undo = page.getByRole("button", { name: /Undo/ });
  for (let i = 0; i < 3; i++) await undo.click();
  await expect(undo).toBeDisabled();
  await expect(
    page.getByRole("button", { name: "Pixel 1", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await first.click();
  await first.click();
  await expect(page.locator("article")).toHaveCount(0);
});

test("profile keeps experience and plans separate in both languages", async ({
  page,
}) => {
  await page.goto("/");
  const about = page.locator("#about");
  for (const language of ["en", "ru"]) {
    const text = messages(language === "ru");
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await page.locator('nav a[href="#about"]').click();
    const regions = about.locator("button[aria-controls=region]");
    await expect(regions).toHaveCount(4);
    await expect(about).toContainText("M3208");
    await regions.nth(2).click();
    await expect(about.locator("#region")).toContainText("HighLoad++");
    await regions.nth(3).click();
    await expect(about.locator("#region")).toContainText(text.profile.focus);
    await regions.nth(1).click();
    await expect(about.locator("button[aria-pressed=true]")).toHaveCount(1);
    await expect(about).toContainText("B2");
    await expect(about).not.toContainText("C1");
    await expect(page.locator('nav a[href="#contact"]')).toHaveCount(0);
    const contact = about.locator("address#contact");
    await expect(contact.locator("a")).toHaveCount(3);
    await expect(
      contact.locator('a[href="mailto:grigoriykirill@gmail.com"]'),
    ).toBeVisible();
    await expect(
      contact.locator('a[href="https://t.me/veImut"]'),
    ).toHaveAccessibleName(/@veImut/);
    await expect(
      page.locator("header [role=link][aria-disabled=true]"),
    ).not.toHaveAttribute("href");
    await page.locator('nav a[href="#experience"]').click();
    const experience = page.locator("#experience");
    await expect(experience).toContainText(text.experience.courses);
    await expect(experience.locator("time")).toHaveAttribute(
      "datetime",
      "2026-10-16",
    );
    await expect(experience.locator("ul")).toBeHidden();
    await experience.locator("summary").click();
    await expect(experience.locator("ul")).toBeVisible();
    await expect(experience.locator("li")).toHaveCount(2);
    await page.locator('nav a[href="#technologies"]').click();
    await expect(about).toHaveCount(0);
    const tech = page.locator("#technologies");
    const topics = tech.locator("[role=group] button[aria-pressed]");
    for (const [i, keyword] of [
      "C++11 – C++23",
      "xUnit",
      "PostgreSQL",
      /RISC-V.*RV32I.*RV32M/,
      "GRASP",
      "CMake",
    ].entries()) {
      await topics.nth(i).click();
      await expect(tech.locator("#topic")).toContainText(keyword);
      if (i === 3)
        await expect(tech.locator("#topic")).toContainText("Icarus Verilog");
      await expect(
        tech.locator("[role=group] button[aria-pressed=true]"),
      ).toHaveCount(1);
    }
    await expect(tech.locator("#topic")).toContainText("Git");
    await expect(tech.locator("#topic")).not.toContainText("Kafka");
    const paths = tech.locator("svg path");
    const colors = () =>
      paths.evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute("stroke")),
      );
    const before = await colors();
    await topics.nth(1).hover();
    expect(await colors()).toEqual(before);
    await tech
      .getByRole("button", { name: text.technologies.learningPlans })
      .click();
    await expect(tech).toContainText("Kafka");
    await tech.getByRole("button", { name: text.technologies.skills }).click();
    await page.getByLabel(text.header.switchLanguage).click();
  }
});

test("legacy contact link opens the profile", async ({ page }) => {
  await page.goto("/#contact");
  await expect(page.locator("#about address")).toBeInViewport();
  await expect(page.locator('nav a[href="#about"]')).toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("SQL filters preserve sorting and close hidden projects", async ({
  page,
}) => {
  await page.goto("/#projects");
  const projects = page.locator("#projects");
  await projects.getByRole("button", { name: /^name/ }).click();
  await expect(projects).toContainText("ORDER BY name ASC");
  await projects.getByRole("button", { name: "Category", exact: true }).click();
  const filters = projects.getByRole("group", { name: "Category" });
  await filters.getByRole("button", { name: "Databases" }).click();
  await expect(projects).toContainText("WHERE category = 'database'");
  await expect(projects.locator("[aria-controls^=details-]")).toHaveCount(1);
  await projects.getByRole("button", { name: /ValStore/ }).click();
  await page.getByRole("slider").fill("600");
  await filters.getByRole("button", { name: "Libraries" }).click();
  await expect(projects.locator("article")).toHaveCount(0);
  await expect(projects).toContainText(
    "WHERE category = 'library' ORDER BY name ASC",
  );
  await projects.getByRole("button", { name: /CircularBuffer/ }).click();
  await filters.getByRole("button", { name: "All" }).click();
  await expect(projects).not.toContainText("WHERE");
  await expect(projects.locator("[aria-controls^=details-]")).toHaveCount(2);
  await expect(projects.locator("article h3")).toHaveText("CircularBuffer");
  await projects.getByRole("button", { name: "Language", exact: true }).click();
  await projects.getByRole("button", { name: "C++", exact: true }).click();
  await expect(projects).toContainText("WHERE language = 'C++'");
  await projects.getByRole("button", { name: /Reset filters/ }).click();
  await expect(projects).not.toContainText("WHERE");
});

test("projects skip Wasm and home works when compilation is blocked", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "WebAssembly", {
      get() {
        document.documentElement.dataset.wasmAttempt = "yes";
        throw new Error("Wasm disabled");
      },
    });
  });
  await page.goto("/#projects");
  await expect(page.locator("#projects")).toBeVisible();
  await expect(page.locator("html")).not.toHaveAttribute(
    "data-wasm-attempt",
    "yes",
  );
  await page.getByRole("link", { name: "Home", exact: true }).first().click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-wasm-attempt",
    "yes",
  );
  await page.getByText("push_back").click();
  await expect(page.locator("figcaption")).toContainText("6 / 12");
});

test("ring rendering failure leaves the portfolio navigable", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(document, "hidden", {
      get() {
        throw new Error("Simulated rendering failure");
      },
    });
  });
  await page.goto("/");
  await expect(
    page.getByRole("img", { name: "Circular buffer diagram" }),
  ).toBeVisible();
  await expect(page.locator("figure button")).toHaveCount(0);
  await page.getByText("View projects").click();
  await expect(page.locator("#projects")).toBeVisible();
});

test("history restores a row even after filtering", async ({ page }) => {
  await page.goto("/#projects/valstore");
  await expect(page.locator("article h3")).toHaveText("ValStore");
  await page.getByRole("button", { name: "Category", exact: true }).click();
  await page.getByRole("button", { name: "Libraries" }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator("article")).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(/#projects\/valstore$/);
  await expect(page.locator("#row-valstore + div article")).toBeVisible();
  await page.goto("/#technologies/databases");
  await expect(page.locator("#topic")).toContainText("PostgreSQL");
  await page.getByText("Learning plans").click();
  await expect(page).toHaveURL(/#technologies\/plans$/);
  await page.goBack();
  await expect(page.locator("#topic")).toContainText("PostgreSQL");
});

test("Back restores the project when the filter hashchange is missed", async ({
  page,
}) => {
  await page.goto("/#projects/valstore");
  await expect(page.locator("article h3")).toHaveText("ValStore");
  await page.evaluate(() => {
    window.addEventListener(
      "hashchange",
      (event) => event.stopImmediatePropagation(),
      { capture: true, once: true },
    );
  });
  await page.getByRole("button", { name: "Category", exact: true }).click();
  await page.getByRole("button", { name: "Libraries" }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator("#row-valstore")).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(/#projects\/valstore$/);
  await expect(page.locator("#row-valstore + div article")).toBeVisible();
});

test("an empty buffer stays empty after idle", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await page.getByLabel("Reset").click();
  for (let i = 0; i < 5; i++) await page.getByText("pop_front").click();
  await page.mouse.move(1, 1);
  await page.clock.fastForward(14000);
  await expect(page.locator("figcaption")).toContainText("0 / 12");
});

test("static portfolio works without scripting", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  await page.goto("/");
  await expect(page.locator("#static")).toBeVisible();
  await expect(page.locator("#static a")).toHaveCount(5);
  await page.close();
});

test("404 survives a broken motion API", async ({ page }) => {
  await page.addInitScript(() => {
    window.matchMedia = () => {
      throw new Error("blocked");
    };
  });
  await page.goto("/#bad");
  await expect(page.locator("#root h1")).toContainText("404");
  await page.locator("nav a[href='#projects']").click();
  await expect(page.locator("#projects")).toBeVisible();
});

test("a section crash leaves navigation usable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Intl, "DateTimeFormat", {
      get() {
        throw new Error("simulated failure");
      },
    });
  });
  await page.goto("/#experience");
  await expect(page.getByRole("alert")).toBeVisible();
  await page.locator("nav a[href='#about']").click();
  await expect(page.locator("#contact")).toBeVisible();
});
