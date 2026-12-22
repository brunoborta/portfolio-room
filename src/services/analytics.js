import { useEggs } from "../eggs/eggStore";
import { isDebug } from "../utils/debugControls";

// Umami Cloud counts the visits, with no cookie, and what the visitors
// find: the achievements (their rarity, one day), the chapters they reach
// and the resets. Only on the built site, and never with #debug, so
// working on the room doesn't count.
const SCRIPT = "https://cloud.umami.is/script.js";

let on = false;
// What comes before the script does, sent once it's in.
const waiting = [];

export function loadAnalytics({
  prod = import.meta.env.PROD,
  debug = isDebug,
  websiteId = import.meta.env.VITE_UMAMI_WEBSITE_ID,
} = {}) {
  if (!prod || debug || !websiteId) return;
  on = true;
  const script = document.createElement("script");
  script.defer = true;
  script.src = SCRIPT;
  script.dataset.websiteId = websiteId;
  // A copy of the site elsewhere (a preview, github.io) isn't counted.
  script.dataset.domains = "borta.eu";
  script.addEventListener("load", () => {
    for (const [name, data] of waiting.splice(0)) send(name, data);
  });
  document.head.appendChild(script);
}

const send = (name, data) => window.umami?.track(name, data);

export function track(name, data) {
  if (!on) return;
  if (window.umami) send(name, data);
  else waiting.push([name, data]);
}

// The chapters reached in this visit: each counts once.
const chaptersSeen = new Set();

export function trackChapter(chapter) {
  if (chaptersSeen.has(chapter)) return;
  chaptersSeen.add(chapter);
  track("chapter", { chapter });
}

// Each achievement as it's found, and the resets. Returns a function that
// stops watching.
export function watchAnalytics() {
  return useEggs.subscribe(({ found }, before) => {
    if (found.length === 0 && before.found.length > 0) {
      track("achievements-reset", { found: before.found.length });
      return;
    }
    for (const id of found) {
      if (!before.found.includes(id)) track("achievement", { id });
    }
  });
}
