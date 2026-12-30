import config from "../../wasm/config.json";
import url from "../../wasm/ring.wasm?url&inline";

let wasmModule: WebAssembly.Module | undefined;
export const capacity = config.capacity;
export const initial = { head: config.head, size: config.size };
type State = typeof initial;
type Action = "push" | "pop" | "reset";
type RingExports = {
  ring_capacity(): number;
  head(): number;
  size(): number;
  reset(size: number): void;
  push(): void;
  pop(): void;
};

type Engine = (action: Action) => State;

export function createWasmRing(startSize = initial.size): Engine {
  if (!wasmModule) {
    const bytes = Uint8Array.from(atob(url.split(",")[1]), (c) =>
      c.charCodeAt(0),
    );
    wasmModule = new WebAssembly.Module(bytes);
  }
  const ring = new WebAssembly.Instance(wasmModule).exports as RingExports;
  ring.reset(startSize);
  if (
    ring.ring_capacity() !== capacity ||
    ring.head() !== initial.head ||
    ring.size() !== startSize
  ) {
    throw new Error("Wasm and site buffer configurations differ");
  }
  return (action: Action): State => {
    if (action === "reset") ring.reset(initial.size);
    else ring[action]();
    const head = ring.head();
    const size = ring.size();
    if (
      !Number.isInteger(head) ||
      head < 0 ||
      head >= capacity ||
      !Number.isInteger(size) ||
      size < 0 ||
      size > capacity
    )
      throw new Error("Invalid ring state");
    return { head, size };
  };
}

export function change(state: State, action: Action): State {
  const { head, size } = state;
  if (action === "reset") return initial;
  const next = (head + 1) % capacity;
  if (action === "pop") return size ? { head: next, size: size - 1 } : state;
  return size === capacity ? { head: next, size } : { head, size: size + 1 };
}

export function createRing(
  startSize = initial.size,
  initialize = createWasmRing,
): Engine {
  let state = { ...initial, size: startSize };
  let wasm: Engine | undefined;
  try {
    wasm = initialize(startSize);
  } catch {
    // The browser may disable WebAssembly or reject compilation under CSP.
  }
  return (action) => {
    if (wasm) {
      try {
        state = wasm(action);
        return state;
      } catch {
        // Discard the failed instance. Replay only this action from the last snapshot.
        wasm = undefined;
      }
    }
    state = change(state, action);
    return state;
  };
}
