import { useTheme } from "../hooks/useTheme";
import { entries } from "../os/fileSystem";
import { trackChapter } from "../services/analytics";
import { useOsStore } from "../os/osStore";
import { useCameraView } from "../stores/cameraView";
import { useVaultCard } from "../story/vaultCard";
import { PROJECTS } from "./eggs";
import { useEggs } from "./eggStore";

// Chapters 2 and 3 are told where the camera goes: with a mouse, at the
// Cristo framed with the monitor and at the desk; on a touch screen, at the
// Cristo alone and at the phone on the desk.
const CHAPTER_OF_VIEW = { twoWorlds: 2, cristo: 2, desk: 3, phone: 3 };

// A chapter reached: towards Links 2 3 4, and for analytics, which counts
// how far visitors go.
function seeChapter(n) {
  useEggs.getState().seeChapter(n);
  trackChapter(n);
}

function opened(entryId) {
  const eggs = useEggs.getState();
  if (entryId === "contact-me") seeChapter(4);
  if (entries[entryId]?.app === "dragoncraft") eggs.find("dragon");
  if (PROJECTS.includes(entryId)) eggs.openProject(entryId);
  if (entryId === "project-4-exe") eggs.find("oops");
  if (entryId === "movie-scratch") eggs.find("scratch");
  if (entryId === "koenig") eggs.find("king");
}

// Finds the easter eggs that show in other stores: the theme, the camera,
// the chapter 1 card and BortaOS. Returns a function that stops watching.
export function watchEggs() {
  const eggs = () => useEggs.getState();
  const stops = [
    // Any switch of theme, but not the room falling asleep or waking up:
    // that dark, and the way back from it, aren't the visitor's doing.
    useTheme.subscribe(({ isLight, asleep }, before) => {
      if (isLight !== before.isLight && !asleep && !before.asleep) {
        eggs().find("dark");
      }
    }),
    useCameraView.subscribe(({ view }) => {
      if (CHAPTER_OF_VIEW[view]) seeChapter(CHAPTER_OF_VIEW[view]);
    }),
    useVaultCard.subscribe(({ open }) => {
      if (open) seeChapter(1);
    }),
    useOsStore.subscribe(({ windows, trashed, showHidden }, before) => {
      // Show hidden files, from the desktop's menu or the phone's.
      if (showHidden && !before.showHidden) eggs().find("hidden");
      const was = new Set(before.windows.map((w) => w.entryId));
      windows
        .filter((w) => !was.has(w.entryId))
        .forEach((w) => opened(w.entryId));
      if (trashed.length > before.trashed.length) eggs().find("trash");
    }),
  ];
  return () => stops.forEach((stop) => stop());
}
