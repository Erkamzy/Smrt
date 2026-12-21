"use client";

import { useEffect, useRef } from "react";

// Карт бүр дэлгэцэнд наалдаж, дараагийн карт дээгүүр нь гулсан ирэхэд
// өмнөх нь жижгэрч, бүдгэрч, үл ялиг хазайн "овоолго" болно.
export default function StackCards({ children, top = 110, step = 22 }: { children: React.ReactNode[]; top?: number; step?: number }) {
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = wrap.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-stack-item]"));
    const inners = items.map((el) => el.querySelector<HTMLElement>("[data-stack-inner]"));
    let frame = 0;

    const update = () => {
      frame = 0;
      const n = items.length;
      items.forEach((el, i) => {
        const inner = inners[i];
        if (!inner) return;
        // Энэ картын дээр хэдэн карт ирж давхарласан бэ (0..n-1-i)
        let covered = 0;
        for (let j = i + 1; j < n; j++) {
          const r = items[j].getBoundingClientRect();
          const h = r.height || 1;
          const pinAt = top + j * step;
          covered += Math.min(1, Math.max(0, (pinAt + h - r.top) / h));
        }
        const scale = 1 - covered * 0.05;
        inner.style.transform = `scale(${scale}) rotateX(${covered * 4}deg)`;
        inner.style.filter = covered > 0.02 ? `brightness(${1 - Math.min(covered, 3) * 0.18})` : "none";
        // Дэлгэцэнд анх орж ирэх хөдөлгөөн
        const r = el.getBoundingClientRect();
        const enter = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight * 0.45)));
        el.style.setProperty("--enter", enter.toFixed(3));
      });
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
  }, [top, step]);

  return (
    <div ref={wrap} className="sc-stack">
      {children.map((child, i) => (
        <div key={i} data-stack-item className="sc-stack-item" style={{ top: top + i * step, zIndex: i + 1 }}>
          <div data-stack-inner className="sc-stack-inner">
            {child}
          </div>
        </div>
      ))}
    </div>
  );
}
