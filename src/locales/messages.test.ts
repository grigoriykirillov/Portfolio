import { expect, test } from "vitest";
import { projectIds } from "../projects/catalog";
import { topicIds } from "../technologies/topics";
import en from "./en.json";
import ru from "./ru.json";

function messageKeys(value: unknown, path = ""): string[] {
  if (typeof value === "string") {
    expect(value.trim(), path).not.toBe("");
    return [path];
  }
  if (!value || typeof value !== "object")
    throw new Error("Invalid message at " + path);
  return Object.entries(value).flatMap(([key, child]) =>
    messageKeys(child, path + "." + key),
  );
}

test("both locales have the same nonempty messages", () => {
  expect(messageKeys(ru).sort()).toEqual(messageKeys(en).sort());
});

test("project and technology routes have localized content", () => {
  for (const locale of [en, ru]) {
    expect(Object.keys(locale.descriptions).sort()).toEqual(
      [...projectIds].sort(),
    );
    expect(locale.topicDetails).toHaveLength(topicIds.length);
    for (const topic of locale.topicDetails) {
      expect(topic.fields.length).toBeGreaterThan(0);
      for (const field of topic.fields) expect(field).toHaveLength(2);
    }
  }
});
