# CircularBuffer on the home page

Keep `ring.wasm` and `CircularBuffer.LICENSE` in the website repository.
Vite embeds the module into the JavaScript bundle. The site build and local
preview work without CMake, a C++ toolchain or access to GitHub.

If WebAssembly is unavailable, the diagram runs in TypeScript. If a running
instance fails, the fallback applies the pending operation to the last valid
buffer state.

## Rebuild the module

Install CMake 3.24+, Git, Zig, llvm-ar, llvm-ranlib and wasm-ld on PATH.
The tested versions are CMake 4.5.2, Zig 0.17.1 and LLVM 23.1.8.
Run from the website root.

```sh
npm run build:wasm
npm test
npm run build
```

CMake FetchContent checks out the CircularBuffer commit pinned by `GIT_TAG`
in `wasm/CMakeLists.txt`. Update that hash to upgrade the library, then run
the commands above. The build refreshes the module and its license together.

## Offline build

To use an existing Git clone containing the pinned commit, configure once
with a local repository path. FetchContent still checks out the exact revision.

```sh
cmake -S wasm -B wasm/build \
  -DCIRCULAR_BUFFER_REPOSITORY="$(cd ../C++/CircularBuffer && pwd)"
npm run build:wasm
```

The repository setting persists in the local CMake cache. To switch back to
GitHub, run the following command and then rebuild the module.

```sh
cmake -S wasm -B wasm/build -U CIRCULAR_BUFFER_REPOSITORY
```

## Buffer configuration

Each Wasm instance owns one fixed-capacity ring and a static allocation.
Values are the logical slot numbers shown in the diagram. The wrapper guards
empty pops. Unexpected exceptions trap because the module has no runtime imports.

The shared capacity, starting index and initial fill are in `config.json`.
CMake generates `config.hpp` in the build directory. Rebuild the module and
the site after editing this file. The illustration is designed for 12 slots.
