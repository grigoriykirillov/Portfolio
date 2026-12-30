export function deployment({ SITE_URL, BASE_PATH, GITHUB_REPOSITORY = "" }) {
  const [owner, repo] = GITHUB_REPOSITORY.split("/");
  const domain = owner && owner.toLowerCase() + ".github.io";
  if (
    SITE_URL &&
    (!/^https?:\/\/[^/]+/i.test(SITE_URL) ||
      /[?#\\\s]/.test(SITE_URL) ||
      /\/(?:\.|%2e){1,2}(?:\/|$)/i.test(SITE_URL))
  ) {
    throw new Error("Invalid SITE_URL");
  }
  const site = SITE_URL
    ? new URL(SITE_URL)
    : domain
      ? new URL("https://" + domain)
      : null;
  if (
    site &&
    (!["https:", "http:"].includes(site.protocol) ||
      site.username ||
      site.password)
  )
    throw new Error("Invalid SITE_URL");
  const path =
    BASE_PATH ??
    (SITE_URL
      ? site.pathname
      : repo && repo.toLowerCase() !== domain
        ? "/" + repo
        : "/");
  if (
    !/^\/[a-zA-Z0-9._~/-]*$/.test(path) ||
    path.includes("//") ||
    path.split("/").some((segment) => segment === "." || segment === "..")
  )
    throw new Error("Invalid BASE_PATH");
  const root = path.endsWith("/") ? path : path + "/";
  return { root, canonical: site ? site.origin + root : null };
}
