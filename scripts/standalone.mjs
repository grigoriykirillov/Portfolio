import { readFileSync, writeFileSync } from "node:fs";
import { deployment } from "./deployment.mjs";
const { root, canonical } = deployment(process.env);
const metadata = canonical
  ? `<link rel="canonical" href="${canonical}">
<meta property="og:url" content="${canonical}">`
  : "";
const notices = [
  ["CircularBuffer", "wasm/CircularBuffer.LICENSE"],
  ["Open Sans", "node_modules/@fontsource/open-sans/LICENSE"],
  ...["react", "react-dom", "scheduler"].map((name) => [
    name,
    "node_modules/" + name + "/LICENSE",
  ]),
]
  .map(([name, path]) => name + "\n" + readFileSync(path, "utf8"))
  .join("\n")
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;");

const html = readFileSync("dist/index.html", "utf8").replace(
  "</body>",
  () => '<template id="licenses">' + notices + "</template>\n</body>",
);
writeFileSync(
  "dist/index.html",
  html.replace("</head>", metadata + "\n</head>"),
);
const result = html
  .replace(
    'href="./favicon.svg"',
    () =>
      'href="data:image/svg+xml;base64,' +
      readFileSync("dist/favicon.svg", "base64") +
      '"',
  )
  .replace(/<link [^>]+href="\.\/(assets\/[\w.-]+\.css)"[^>]*>/, (_, path) => {
    const css = readFileSync("dist/" + path, "utf8").replace(
      /url\(\.\/([\w.-]+\.woff2?)\)/g,
      (_, name) =>
        "url(data:font/" +
        name.split(".").pop() +
        ";base64," +
        readFileSync("dist/assets/" + name, "base64") +
        ")",
    );
    return "<style>" + css + "</style>";
  })
  .replace(
    /<script [^>]+src="\.\/(assets\/[\w.-]+\.js)"[^>]*><\/script>/,
    (_, path) =>
      '<script type="module">' +
      readFileSync("dist/" + path, "utf8").replaceAll(
        "</script",
        "<\\/script",
      ) +
      "</script>",
  );
writeFileSync("preview.html", result);

// A nested missing URL cannot resolve relative asset paths on GitHub Pages.
const missing = result
  .replace(/<body(\s|>)/, "<body data-missing$1")
  .replace(
    /<title>.*?<\/title>/,
    "<title>404 · George Kirillov — Portfolio</title>",
  )
  .replace(
    /<main id="static"[^>]*>[\s\S]*?<\/main>/,
    '<main id="static" lang="en"><h1>404 — Page not found</h1><a href="./">Return to portfolio</a></main>',
  )
  .replace(
    "<head>",
    '<head><base href="' + root + '"><meta name="robots" content="noindex">',
  );
if (
  !missing.includes("<body data-missing") ||
  !missing.includes("Return to portfolio") ||
  !missing.includes("<base href=") ||
  !result.includes('<script type="module">') ||
  result.includes('href="./assets/')
)
  throw new Error("Cannot inline production HTML");
writeFileSync("dist/404.html", missing);
