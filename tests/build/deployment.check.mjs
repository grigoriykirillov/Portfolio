import { test } from "node:test";
import assert from "node:assert/strict";
import { deployment } from "../../scripts/deployment.mjs";
test("Pages roots and explicit paths", () => {
  assert.equal(deployment({}).root, "/");
  assert.equal(
    deployment({ GITHUB_REPOSITORY: "user/user.github.io" }).root,
    "/",
  );
  assert.deepEqual(deployment({ GITHUB_REPOSITORY: "user/portfolio" }), {
    root: "/portfolio/",
    canonical: "https://user.github.io/portfolio/",
  });
  assert.equal(deployment({ BASE_PATH: "/demo" }).root, "/demo/");
  assert.equal(
    deployment({
      SITE_URL: "https://example.org",
      GITHUB_REPOSITORY: "user/site",
    }).canonical,
    "https://example.org/",
  );
  assert.throws(() => deployment({ BASE_PATH: "//other.site" }));
});

test("rejects malformed or ambiguous publication settings", () => {
  for (const SITE_URL of [
    "javascript:alert(1)",
    "https://user:pass@example.org",
    "https://example.org/?q=1",
    "https://example.org/#top",
    "https://example.org/?",
    "https://example.org/#",
    "https://example.org/portfolio/../",
    "https://example.org/portfolio/%2e%2e/",
    "https:example.org",
    "https://example.org/port\\folio",
  ]) {
    assert.throws(() => deployment({ SITE_URL }), /Invalid SITE_URL/);
  }
  for (const BASE_PATH of [
    "relative",
    "/a/../",
    "/./",
    "/a//b",
    '/"><script>',
  ]) {
    assert.throws(() => deployment({ BASE_PATH }), /Invalid BASE_PATH/);
  }
});
