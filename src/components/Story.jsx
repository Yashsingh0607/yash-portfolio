import { lazy, Suspense, useMemo } from "react";
import { canUseWebGL } from "../lib/webgl";
import useMedia from "../lib/useMedia";

// The 3D world loads in the background. Without WebGL, or with reduced motion, the sections are plain panels.
const World = lazy(() => import("./World"));

export default function Story() {
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const webgl = useMemo(() => canUseWebGL(), []);
  if (reduced || !webgl) return null;
  return (
    <Suspense fallback={null}>
      <World />
    </Suspense>
  );
}
