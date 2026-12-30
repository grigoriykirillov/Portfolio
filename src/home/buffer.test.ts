import { test, expect } from "vitest";
import {
  createWasmRing,
  change,
  createRing,
  initial,
  capacity,
} from "./buffer";

test("wraps and evicts the oldest entry when full", () => {
  const change = createRing();
  let state = initial;
  for (let i = initial.size; i < capacity; i++) state = change("push");
  expect(state).toEqual({ head: 7, size: 12 });
  expect(change("push")).toEqual({ head: 8, size: 12 });
});

test("popping stops at zero and reset restores the example", () => {
  const change = createRing();
  let state = initial;
  for (let i = 0; i < 20; i++) state = change("pop");
  expect(state).toEqual({ head: 0, size: 0 });
  expect(change("reset")).toEqual(initial);
});

test("Wasm instances are independent across wraparound and empty transitions", () => {
  const a = createWasmRing(0),
    b = createWasmRing();
  for (let i = 0; i < 36; i++) {
    expect(a("push")).toEqual({ head: (7 + i) % capacity, size: 1 });
    expect(a("pop")).toEqual({ head: (8 + i) % capacity, size: 0 });
  }
  expect(b("push")).toEqual({ head: 7, size: 6 });
});

test("TypeScript and Wasm agree on every operation", () => {
  const wasm = createWasmRing();
  let state = initial;
  for (const action of ["push", "pop", "reset", "pop", "push"] as const) {
    for (let i = 0; i < 32; i++) {
      state = change(state, action);
      expect(wasm(action)).toEqual(state);
    }
  }
});

test("blocked compilation keeps the intro and controls usable", () => {
  const operate = createRing(0, () => {
    throw new Error("blocked");
  });
  expect(operate("push")).toEqual({ head: 7, size: 1 });
  expect(operate("pop")).toEqual({ head: 8, size: 0 });
  expect(operate("reset")).toEqual(initial);
});

test("a trap after a write replays the operation exactly once", () => {
  let count = 0;
  const operate = createRing(5, () => {
    const wasm = createWasmRing();
    return (action) => {
      const state = wasm(action);
      if (++count === 3) throw new WebAssembly.RuntimeError("trap");
      return state;
    };
  });
  operate("pop");
  operate("pop");
  expect(operate("push")).toEqual({ head: 9, size: 4 });
  expect(operate("push")).toEqual({ head: 9, size: 5 });
  expect(count).toBe(3);
});
