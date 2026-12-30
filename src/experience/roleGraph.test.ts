import { expect, test } from "vitest";
import { roleGraph } from "./roleGraph";

test("parallel roles share a predecessor and can converge", () => {
  const first = { start: "2025-01-01", end: "2025-02-01" };
  const a = { start: "2025-03-01", end: "2025-08-01" };
  const b = { start: "2025-08-01", end: "2025-09-01" };
  const last = { start: "2025-10-01" };
  const graph = roleGraph([last, b, first, a]);
  expect(graph.head).toEqual([first]);
  expect(graph.entries.map((entry) => entry.next)).toEqual([
    [a, b],
    [last],
    [last],
    [],
  ]);
});

test("an ongoing role can overlap a chain of shorter roles", () => {
  const long = { start: "2025-01-01" };
  const first = { start: "2025-02-01", end: "2025-05-01" };
  const last = { start: "2025-06-01" };
  const graph = roleGraph([long, first, last]);
  expect(graph.head).toEqual([long, first]);
  expect(graph.entries.map((entry) => entry.next)).toEqual([[], [last], []]);
});
