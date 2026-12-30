import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { deployment } from "../../scripts/deployment.mjs";

const { root, canonical } = deployment(process.env);
const index = readFileSync("dist/index.html", "utf8");
const preview = readFileSync("preview.html", "utf8");
const missing = readFileSync("dist/404.html", "utf8");

test("production entry points and fonts are present", () => {
  const paths = [...index.matchAll(/(?:src|href)="\.\/([\w./-]+)"/g)].map(
    (match) => match[1],
  );
  for (const extension of [".css", ".js", ".svg"]) {
    assert.ok(
      paths.some((path) => path.endsWith(extension)),
      extension,
    );
  }
  for (const path of paths) {
    const file = readFileSync("dist/" + path);
    assert.ok(file.length);
    if (path.endsWith(".css")) {
      const fonts = [
        ...file.toString().matchAll(/url\(\.\/([\w.-]+\.woff2?)\)/g),
      ];
      assert.ok(fonts.length);
      for (const [, font] of fonts)
        assert.ok(readFileSync("dist/assets/" + font).length);
    }
  }
  assert.match(index, /<main id="static"[^>]*>[\s\S]*?Selected projects/);
  if (canonical) {
    assert.ok(index.includes('rel="canonical" href="' + canonical + '"'));
    assert.ok(index.includes('property="og:url" content="' + canonical + '"'));
  } else assert.doesNotMatch(index, /rel="canonical"|property="og:url"/);
});

test("preview and nested 404 are self-contained", () => {
  for (const [file, html] of Object.entries({ preview, missing })) {
    assert.ok(
      !/(?:src|href)="\.\/assets\/|url\(\.\//.test(html),
      file + " references external assets",
    );
    assert.ok(
      html.includes('<script type="module">'),
      file + " lacks an inline module",
    );
    assert.ok(
      html.includes("data:font/woff2;base64,"),
      file + " lacks inline fonts",
    );
    assert.ok(
      /id="licenses">CircularBuffer[\s\S]*?SIL Open Font License/.test(html),
      file + " lacks license notices",
    );
  }
  assert.ok(missing.includes('<base href="' + root + '">'));
  assert.ok(missing.includes("<body data-missing"));
  assert.ok(missing.includes('name="robots" content="noindex"'));
  assert.ok(missing.includes('<a href="./">Return to portfolio'));
  assert.ok(!missing.includes('rel="canonical"'));
});

test("Production, preview and 404 embed the same Wasm binary", () => {
  const bytes = readFileSync("wasm/ring.wasm");
  const encoded = bytes.toString("base64");
  const script = index.match(
    /<script [^>]*src="\.\/(assets\/[\w.-]+\.js)"/,
  )?.[1];
  assert.ok(script, "Missing production entry script");
  const bundle = readFileSync("dist/" + script, "utf8");
  assert.ok(bundle.includes(encoded), "Entry script does not embed ring.wasm");
  for (const [file, html] of Object.entries({ preview, missing })) {
    const inline = html.match(
      /<script type="module">([\s\S]*?)<\/script>/,
    )?.[1];
    assert.ok(inline?.includes(encoded), file + " does not embed ring.wasm");
  }
  assert.deepEqual(
    WebAssembly.Module.imports(new WebAssembly.Module(bytes)),
    [],
  );
});
