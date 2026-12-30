import { expect, test } from "vitest";
import { projectIds } from "../projects/catalog";
import { topicIds } from "../technologies/topics";
import { resolveRoute } from "./routes";

test("deep links and legacy anchors", () => {
  for (const id of projectIds)
    expect(resolveRoute("#projects/" + id)).toEqual({
      page: "projects",
      detail: id,
    });
  for (const id of [...topicIds, "plans"])
    expect(resolveRoute("#technologies/" + id)).toEqual({
      page: "technologies",
      detail: id,
    });
  expect(resolveRoute("#contact").page).toBe("about");
  expect(resolveRoute("").page).toBe("top");
});

test("unknown routes and server errors", () => {
  for (const hash of [
    "#about/test",
    "#projects/unknown",
    "#technologies/cpp/more",
    "#tech",
    "#projects/",
  ])
    expect(resolveRoute(hash).page).toBe("404");
  expect(resolveRoute("#projects", true).page).toBe("404");
});
