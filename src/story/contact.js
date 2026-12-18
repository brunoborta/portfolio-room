import { useCameraView } from "../stores/cameraView";
import { useOsStore } from "../os/osStore";
import { usesMouse } from "../utils/pointer";

// Chapter 4: contact-me.exe in BortaOS, on the monitor with a mouse, and
// full screen out of the phone on the desk on touch screens.
export function openContact() {
  useCameraView.getState().setView(usesMouse() ? "os" : "phoneOs");
  useOsStore.getState().open("contact-me");
}
