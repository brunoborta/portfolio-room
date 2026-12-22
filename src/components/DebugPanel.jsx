import { lazy, Suspense } from "react";
import { isDebug } from "../utils/debugControls";

// leva's panel, with #debug only: a visitor never downloads it.
const Leva = lazy(() =>
  import("leva").then((module) => ({ default: module.Leva }))
);

export default function DebugPanel() {
  if (!isDebug) return null;
  return (
    <Suspense fallback={null}>
      <Leva />
    </Suspense>
  );
}
