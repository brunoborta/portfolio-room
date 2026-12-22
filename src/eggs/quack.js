import { asset } from "../utils/asset";

// The rubber duck's quack, from public/media (trimmed to the quack itself,
// so it sounds the moment it's clicked). One sound, kept: each squeeze
// starts it over.
let sound;

// Loads it ahead, once the room has loaded (Drawer.jsx), so the first
// squeeze isn't late.
export function loadQuack() {
  if (sound) return;
  sound = new Audio(asset("/media/quack-sound-effect.mp3"));
  sound.preload = "auto";
}

export function quack() {
  loadQuack();
  sound.currentTime = 0;
  // A browser that won't play (no sound allowed yet) just stays quiet.
  sound.play()?.catch(() => {});
}
