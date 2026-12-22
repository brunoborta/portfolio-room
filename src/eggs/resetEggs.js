import { useOsStore } from "../os/osStore";
import { useEggs } from "./eggStore";

// Back to a first visit: no achievement, nor any step towards one. BortaOS
// lets go of what finding some left behind, so they can be found again:
// the deleted files come back (Bye Bye Bye) and the hidden ones hide again
// (I Still Haven't Found What I'm Looking For). The theme stays: night
// mode is found by switching to it, whatever it was before.
export function resetEggs() {
  useEggs.getState().reset();
  useOsStore.setState({ trashed: [], showHidden: false });
}
