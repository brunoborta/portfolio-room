// A file from public/, under the folder the site is served from: the root
// on its own domain, /portfolio-room/ on GitHub Pages (vite.config.js).
export function asset(path) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
}
