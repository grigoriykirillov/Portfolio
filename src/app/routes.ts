import { projectIds } from "../projects/catalog";
import { topicIds } from "../technologies/topics";

const pages = ["top", "about", "experience", "projects", "technologies"];

export function resolveRoute(hash: string, missing = false) {
  const [path, detail, ...extra] = (hash.slice(1) || "top").split("/");
  const page = path === "contact" ? "about" : path;
  const valid =
    detail === undefined ||
    (page === "projects" && projectIds.includes(detail)) ||
    (page === "technologies" &&
      (detail === "plans" || topicIds.includes(detail)));
  if (missing || extra.length || !pages.includes(page) || !valid)
    return { page: "404", detail: undefined };
  return { page, detail };
}
