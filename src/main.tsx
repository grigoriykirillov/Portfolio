import { createRoot } from "react-dom/client";
import "@fontsource/open-sans/latin-500.css";
import "@fontsource/open-sans/cyrillic-500.css";
import "@fontsource/open-sans/latin-600.css";
import "@fontsource/open-sans/cyrillic-600.css";
import { Boundary } from "./shared/Boundary";
import { App } from "./app/App";

createRoot(document.getElementById("root")!).render(
  <Boundary fallback={null}>
    <App />
  </Boundary>,
);
