import { useEffect } from "react";
import type { Scene } from "@/data/model";

// Read the viewport position only. Native scrolling owns all input and inertia.
export function useSectionScroll(
  sections: Scene[],
  activate: (scene: Scene) => void,
  finish: () => void,
) {
  const key = sections.join(",");
  useEffect(() => {
    const nodes = key.split(",").map((id) => document.getElementById(id)!);
    let frame = 0;
    function measure() {
      frame = 0;
      const middle = innerHeight / 2;
      const current =
        nodes.findLast((node) => node.getBoundingClientRect().top <= middle) ??
        nodes[0];
      activate(current.id as Scene);
    }
    function follow() {
      if (scrollY > 0) finish();
      if (!frame) frame = requestAnimationFrame(measure);
    }
    function syncHash() {
      const id = location.hash.slice(1);
      const target = nodes.find((node) => node.id === id);
      if (target) {
        finish();
        target.scrollIntoView({ behavior: "instant" });
      }
      follow();
    }
    function remember() {
      measure();
      const current =
        nodes.findLast(
          (node) => node.getBoundingClientRect().top <= innerHeight / 2,
        ) ?? nodes[0];
      if (location.hash !== "#" + current.id)
        history.replaceState(history.state, "", "#" + current.id);
    }
    syncHash();
    const observer = new ResizeObserver(follow);
    nodes.forEach((n) => observer.observe(n));
    window.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("scrollend", remember);
    window.addEventListener("hashchange", syncHash);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", follow);
      window.removeEventListener("scrollend", remember);
      window.removeEventListener("hashchange", syncHash);
    };
  }, [key, activate, finish]);
}
