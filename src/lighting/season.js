import { asset } from "../utils/asset";
// The holiday set (a Christmas tree in place of the aquarium, with its own
// lightmaps) runs from 1 December to 15 January in the visitor's local time.
export function isChristmas(date) {
  const month = date.getMonth();
  return month === 11 || (month === 0 && date.getDate() <= 15);
}

// `?season=christmas|normal` previews either set at any time of year.
export function pickSeason(date, search) {
  const forced = new URLSearchParams(search).get("season");
  if (forced === "christmas" || forced === "normal") return forced;
  return isChristmas(date) ? "christmas" : "normal";
}

// Picked once at load: a page left open past 15 January keeps its set.
export const SEASON = pickSeason(new Date(), window.location.search);

export function lightmapUrl(model, theme, season = SEASON) {
  const folder =
    season === "christmas"
      ? asset("/lightmaps/christmas")
      : asset("/lightmaps");
  return `${folder}/${model}-${theme}.webp`;
}
