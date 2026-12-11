import { useEffect, useRef } from "react";

const INTERACTIVE_SELECTOR =
  "a, button, summary, [role='button'], label.check-label";
const CARD_SELECTOR =
  ".tilt-3d, .career-card, .panel, .milestone, .orb-scene";

export default function CustomCursor() {
  const outerRef = useRef(null);
  const coreRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!fine || reduced) return;

    const outer = outerRef.current;
    const core = coreRef.current;
    if (!outer || !core) return;

    document.documentElement.classList.add("has-custom-cursor");

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let visible = false;
    let rafId = 0;

    const tick = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;
      currentX += dx * 0.24;
      currentY += dy * 0.24;
      const skew = Math.max(-14, Math.min(14, dx * 0.45));
      outer.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) rotate(${skew.toFixed(1)}deg)`;
      core.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    const setHoverState = (target) => {
      if (!(target instanceof Element)) {
        outer.dataset.state = "idle";
        core.dataset.state = "idle";
        return;
      }
      if (target.closest("input, textarea, select")) {
        outer.dataset.state = "field";
        core.dataset.state = "field";
      } else if (target.closest(INTERACTIVE_SELECTOR)) {
        outer.dataset.state = "interactive";
        core.dataset.state = "interactive";
      } else if (target.closest(CARD_SELECTOR)) {
        outer.dataset.state = "card";
        core.dataset.state = "card";
      } else {
        outer.dataset.state = "idle";
        core.dataset.state = "idle";
      }
    };

    const onMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        currentX = targetX;
        currentY = targetY;
        visible = true;
        outer.dataset.visible = "true";
        core.dataset.visible = "true";
      }
      setHoverState(e.target);
    };

    const onDown = () => {
      outer.dataset.pressed = "true";
      core.dataset.pressed = "true";
    };

    const onUp = () => {
      outer.dataset.pressed = "false";
      core.dataset.pressed = "false";
    };

    const onLeave = () => {
      visible = false;
      outer.dataset.visible = "false";
      core.dataset.visible = "false";
    };

    rafId = requestAnimationFrame(tick);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div className="cursor-layer" aria-hidden="true">
      <div ref={outerRef} className="cursor-reticle" data-state="idle">
        <span className="cursor-shape" />
      </div>
      <div ref={coreRef} className="cursor-core" data-state="idle">
        <span className="cursor-pip" />
      </div>
    </div>
  );
}
