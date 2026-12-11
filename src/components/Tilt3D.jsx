import { useRef } from "react";

export function useTiltHandlers(intensity = 7) {
  const ref = useRef(null);

  const onPointerMove = (e) => {
    const el = ref.current;
    if (!el || e.pointerType === "touch") return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * intensity;
    const ry = (px - 0.5) * intensity;
    el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
    el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
  };

  const onPointerLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--mx", "50%");
    el.style.setProperty("--my", "50%");
  };

  return { ref, onPointerMove, onPointerLeave };
}

export default function Tilt3D({
  as: Tag = "div",
  className = "",
  intensity = 6,
  children,
  ...props
}) {
  const { ref, onPointerMove, onPointerLeave } = useTiltHandlers(intensity);
  return (
    <Tag
      ref={ref}
      className={`tilt-3d ${className}`.trim()}
      onPointerMove={(e) => {
        onPointerMove(e);
        props.onPointerMove?.(e);
      }}
      onPointerLeave={(e) => {
        onPointerLeave(e);
        props.onPointerLeave?.(e);
      }}
      {...props}
    >
      {children}
    </Tag>
  );
}
