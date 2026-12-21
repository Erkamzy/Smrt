"use client";

import { useEffect, useRef } from "react";

// Гүйлгэлтийн явцыг 0..1 хооронд `--p` CSS хувьсагч болгон бичнэ.
// Хүүхэд элементүүд `calc(var(--p) * ...)` ашиглан гүйлгэлттэй уялдаж хөдөлнө.
//  - mode="view": элементийн дээд ирмэг дэлгэцийн `from` хэсгээс `to` хэсэг хүрэх хооронд (дэлгэцийн өндрийн харьцаагаар)
//  - mode="pin":  өндөр секц дотор sticky хэсэг наалдсан байх хугацаанд
export function useScrollProgress<T extends HTMLElement>(
  onProgress?: (p: number) => void,
  { mode = "view", from = 1, to = 0 }: { mode?: "view" | "pin"; from?: number; to?: number } = {}
) {
  const ref = useRef<T>(null);
  const cb = useRef(onProgress);
  useEffect(() => {
    cb.current = onProgress;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--p", "1");
      cb.current?.(1);
      return;
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      let p: number;
      if (mode === "pin") {
        const span = r.height - vh;
        p = span > 0 ? -r.top / span : 0;
      } else {
        p = (vh * from - r.top) / (vh * (from - to));
      }
      p = Math.min(1, Math.max(0, p));
      el.style.setProperty("--p", p.toFixed(4));
      cb.current?.(p);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [mode, from, to]);

  return ref;
}

export default function ScrollVar({
  children,
  className = "",
  style,
  from,
  to,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  from?: number;
  to?: number;
}) {
  const ref = useScrollProgress<HTMLDivElement>(undefined, { from, to });
  return (
    <div ref={ref} className={className} style={{ "--p": 0, ...style } as React.CSSProperties}>
      {children}
    </div>
  );
}
