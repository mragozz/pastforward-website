import { copyFileSync, mkdirSync } from "node:fs";

const routes = ["about", "services", "process", "faqs", "contact"];

for (const route of routes) {
  mkdirSync(`dist/${route}`, { recursive: true });
  copyFileSync("dist/index.html", `dist/${route}/index.html`);
}
