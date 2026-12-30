# Development

## Edit the portfolio

Each section keeps its components and styles together in `src/`. The application entry point is `src/main.tsx`.

| Directory                            | Contents                                              |
| ------------------------------------ | ----------------------------------------------------- |
| [app](../src/app/)                   | Navigation, preferences, and the 404 page             |
| [home](../src/home/)                 | Buffer diagram, animation, and execution engines      |
| [profile](../src/profile/)           | Education, interests, and contacts                    |
| [experience](../src/experience/)     | Roles and links between overlapping periods           |
| [projects](../src/projects/)         | Project catalog, filters, and interactive examples    |
| [technologies](../src/technologies/) | Skills graph and learning plans                       |
| [shared](../src/shared/)             | Layout, links, motion preferences, and error handling |
| [locales](../src/locales/)           | English and Russian translations                      |

Keep the same translation keys in `en.json` and `ru.json`. When adding a project, use its catalog ID as the key in `descriptions`. Update the English summary in [index.html](../index.html) for visitors who have JavaScript disabled.

Open `#projects/valstore` or `#technologies/databases` to test a direct link. Use Back and Forward to check that the selection follows the URL.

## Configuration

[config/](../config/) contains the ESLint, Prettier, Vite, and Playwright settings. Use the npm scripts from the repository root. Prettier resolves its configuration through `package.json`. TypeScript uses `tsconfig.json` in the root. Clang reads its settings from [wasm/](../wasm/).

For VS Code, add these workspace settings to `.vscode/settings.json`.

```json
{
  "eslint.options": { "overrideConfigFile": "config/eslint.config.js" },
  "prettier.ignorePath": "config/prettierignore"
}
```

## Run checks

```sh
npm run check
npm audit
npx playwright install chromium
npm run e2e
```

`npm run check` runs Prettier, ESLint, unit tests, deployment checks, the TypeScript compiler, and the production build. It also checks the generated files in [tests/build](../tests/build/).

Use `npm run e2e:chrome` with an existing Google Chrome installation to skip the Chromium download. Both browser suites start Vite on port 4174.

## Format the code

Run `npm run format` to apply Prettier and clang-format. For C++ checks, install clang-tidy and the [WebAssembly toolchain](../wasm/README.md), then run `npm run lint:wasm`.
