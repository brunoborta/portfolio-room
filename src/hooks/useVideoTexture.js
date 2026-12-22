import { useEffect, useState } from "react";
import { useThree } from "@react-three/fiber";
import { VideoTexture } from "three";

// A playing video as a texture: muted, looping, inline, as drei's
// useVideoTexture makes it. drei's also streams .m3u8 through hls.js,
// which it then puts in the bundle (about 160 KB gzipped); the room only
// plays .mp4 files, which the browser plays by itself.
export function useVideoTexture(src) {
  const gl = useThree((state) => state.gl);
  const [texture] = useState(() => {
    const video = Object.assign(document.createElement("video"), {
      src,
      crossOrigin: "anonymous",
      loop: true,
      muted: true,
      playsInline: true,
    });
    const texture = new VideoTexture(video);
    texture.colorSpace = gl.outputColorSpace;
    return texture;
  });
  useEffect(() => {
    texture.image.play();
  }, [texture]);
  return texture;
}
