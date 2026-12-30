<div align="center">

# Portfolio

[![CI](https://github.com/grigoriykirillov/Portfolio/actions/workflows/portfolio.yml/badge.svg?branch=main)](https://github.com/grigoriykirillov/Portfolio/actions/workflows/portfolio.yml)
![React](https://img.shields.io/badge/React-19-087EA4?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/build-Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![WebAssembly](https://img.shields.io/badge/WebAssembly-C%2B%2B17-654FF0?style=flat-square&logo=webassembly&logoColor=white)
![Playwright](https://img.shields.io/badge/tests-Playwright-357A38?style=flat-square)

</div>

Portfolio is a bilingual website built with React, TypeScript, and Vite. It includes interactive project demos and a circular buffer that runs in the browser using WebAssembly. The site can be hosted on any static web server.

## Quick start

Use Node.js 24 and npm. Run these commands in the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. On the home page, select `push_back` to add an item to the circular buffer. Once all 12 slots are full, the next item replaces the oldest one.

## Build the site

```sh
npm run build
```

Serve `dist/` on a static web server or open `preview.html` directly in a browser. The build uses the included WebAssembly module. A C++ compiler is optional.

## Documentation

| Guide                              | Topics                                                   |
| ---------------------------------- | -------------------------------------------------------- |
| [Development](docs/development.md) | Source layout, localization, code style, and tests       |
| [Circular buffer](wasm/README.md)  | CMake, WebAssembly, and the TypeScript fallback          |
| [GitHub Pages](docs/deployment.md) | Continuous integration, site URLs, and manual deployment |
