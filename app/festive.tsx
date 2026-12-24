"use client";
import { useEffect, useRef, type RefObject } from "react";
type API = { gift: () => void; celebrate: () => void };
export default function Festive({
  api,
  opened,
}: {
  api: RefObject<API | null>;
  opened: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const inner = useRef(false);
  useEffect(() => {
    inner.current = opened;
  }, [opened]);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let clean: (() => void) | undefined;
    let active = true;
    import("./winter")
      .then(({ start }) => {
        if (!active || !canvas.current) return;
        const scene = start(canvas.current, () => inner.current);
        if (scene) {
          api.current = scene;
          clean = scene.dispose;
        }
      })
      .catch(() => {
        api.current = null;
      });
    return () => {
      active = false;
      api.current = null;
      clean?.();
    };
  }, [api]);
  return <canvas className="fx" ref={canvas} aria-hidden="true" />;
}
