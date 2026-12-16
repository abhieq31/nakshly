"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

export function Dropdown({
  label, active, children, align = "left", width = "w-72",
}: {
  label: React.ReactNode;
  active?: boolean;
  children: (close: () => void) => React.ReactNode;
  align?: "left" | "right";
  width?: string;
}) {
  const [open, setOpen] = useState(false);
  const [box, setBox] = useState<{ top: number; left: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const labelText = typeof label === "string" ? label : "Filters";

  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const r = btn.current?.getBoundingClientRect();
      if (!r) return;
      const panel = ref.current?.querySelector("[data-panel]") as HTMLElement | null;
      const w = panel?.offsetWidth ?? 288;
      let left = align === "right" ? r.right - w : r.left;
      left = Math.max(8, Math.min(left, window.innerWidth - w - 8));
      setBox({ top: r.bottom + 8, left });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    const onDoc = (e: PointerEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      document.removeEventListener("pointerdown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, align]);

  return (
    <div className="relative" ref={ref}>
      <button
        ref={btn}
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`chip whitespace-nowrap ${active ? "chip-on" : ""}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={panelId}
      >
        {label} <ChevronDown className="h-4 w-4" aria-hidden />
      </button>
      {open && (
        <div
          id={panelId}
          data-panel
          role="dialog"
          aria-label={labelText}
          style={box ? { top: box.top, left: box.left } : { top: 0, left: 8 }}
          className={`fixed z-[1400] ${width} max-h-[min(70dvh,28rem)] max-w-[calc(100vw-1rem)] overflow-y-auto rounded-xl border border-line bg-white p-4 shadow-xl`}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}
