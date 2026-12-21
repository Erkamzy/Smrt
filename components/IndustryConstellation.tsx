"use client";

/* eslint-disable @next/next/no-img-element -- салбарын зургууд smrt.mn-ээс шууд ачаалагдана */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useScrollProgress } from "./ScrollVar";

export type Industry = { icon: React.ReactNode; title: string; text: string; href: string; img?: string };

const clamp = (v: number) => Math.min(1, Math.max(0, v));

// Дээр гэрэлтэх лого, түүнээс доош нимгэн муруй шугамууд сарнина.
// Гүйлгэх тусам шугам бүр зурагдаж, дагуу нь шошго гулсан, төгсгөлд нь салбарын карт гарч ирнэ.
export default function IndustryConstellation({ items }: { items: Industry[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const orb = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const lines = useRef<(SVGPathElement | null)[]>([]);
  const chips = useRef<(HTMLSpanElement | null)[]>([]);
  const [paths, setPaths] = useState<string[]>([]);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const last = useRef(0);

  // Шугамын замыг картуудын бодит байрлалаас тооцно
  const measure = useCallback(() => {
    const s = stage.current;
    const o = orb.current;
    if (!s || !o) return;
    // offset* утгууд transform-оос хамаарахгүй тул анимацийн явцад ч зөв байрлал өгнө
    const x0 = o.offsetLeft + o.offsetWidth / 2;
    const y0 = o.offsetTop + o.offsetHeight / 2;
    setBox({ w: s.offsetWidth, h: s.offsetHeight });
    setPaths(
      cards.current.map((c) => {
        if (!c) return "";
        const x1 = c.offsetLeft + c.offsetWidth / 2;
        const y1 = c.offsetTop + 2;
        const dy = y1 - y0;
        return `M ${x0} ${y0} C ${x0} ${y0 + dy * 0.55}, ${x1} ${y1 - dy * 0.55}, ${x1} ${y1}`;
      })
    );
  }, []);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (stage.current) ro.observe(stage.current);
    return () => ro.disconnect();
  }, [measure]);

  const apply = useCallback(
    (p: number) => {
      last.current = p;
      const n = items.length;
      const o = orb.current;
      if (o) o.style.setProperty("--o", clamp(p / 0.08).toFixed(3));
      for (let i = 0; i < n; i++) {
        const start = 0.06 + (i * 0.74) / n;
        const t = clamp((p - start) / 0.2);
        const c = clamp((t - 0.6) / 0.4);
        lines.current[i]?.style.setProperty("stroke-dashoffset", (1 - t).toFixed(4));
        const chip = chips.current[i];
        if (chip) {
          chip.style.offsetDistance = `${(t * 100).toFixed(2)}%`;
          chip.style.opacity = t > 0 && c < 1 ? "1" : "0";
        }
        const card = cards.current[i];
        if (card) {
          card.style.opacity = c.toFixed(3);
          card.style.transform = `translateY(${(1 - c) * 40}px) scale(${0.82 + c * 0.18})`;
          card.style.filter = c < 1 ? `blur(${(1 - c) * 10}px)` : "none";
          card.style.pointerEvents = c > 0.5 ? "auto" : "none";
        }
      }
    },
    [items.length]
  );

  const ref = useScrollProgress<HTMLDivElement>(apply, { mode: "pin" });

  // Зам шинэчлэгдсэний дараа одоогийн явцыг дахин хэрэглэнэ
  useEffect(() => apply(last.current), [paths, apply]);

  return (
    <div ref={ref} className="relative" style={{ height: `${items.length * 55 + 100}vh` }}>
      <div className="sticky top-0 flex h-screen flex-col pb-8 pt-24">
        <div ref={stage} className="relative flex flex-1 flex-col">
          {/* Шугамууд */}
          <svg className="pointer-events-none absolute inset-0 overflow-visible" width={box.w} height={box.h} aria-hidden="true">
            <defs>
              <linearGradient id="sc-line" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.9" />
                <stop offset="100%" stopColor="var(--accent-2)" stopOpacity="0.35" />
              </linearGradient>
            </defs>
            {paths.map((d, i) => (
              <g key={i}>
                <path d={d} fill="none" stroke="var(--line)" strokeWidth="1" />
                <path
                  ref={(el) => { lines.current[i] = el; }}
                  d={d}
                  fill="none"
                  stroke="url(#sc-line)"
                  strokeWidth="1.5"
                  pathLength={1}
                  strokeDasharray="1 1"
                  strokeDashoffset="1"
                  className="sc-line-glow"
                />
              </g>
            ))}
          </svg>

          {/* Шугамын дагуу гулсах шошго */}
          {paths.map((d, i) => (
            <span
              key={i}
              ref={(el) => { chips.current[i] = el; }}
              className="sc-line-chip"
              style={{ offsetPath: `path("${d}")`, opacity: 0 }}
              aria-hidden="true"
            >
              {items[i].title}
            </span>
          ))}

          {/* Гэрэлтэх лого */}
          <div className="flex justify-center">
            <div ref={orb} className="sc-orb" style={{ "--o": 0 } as React.CSSProperties}>
              <span className="sc-orb-core">
                <svg viewBox="0 0 24 24" className="h-9 w-9" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
                  <rect x="5.5" y="8.5" width="4.5" height="3.5" rx="0.8" fill="currentColor" stroke="none" />
                  <path d="M5.5 15.5h7" strokeLinecap="round" />
                </svg>
              </span>
            </div>
          </div>

          {/* Салбарын картууд */}
          <div className="mx-auto mt-auto grid w-full max-w-6xl grid-cols-3 gap-5 px-6" style={{ height: "56%" }}>
            {items.map((it, i) => (
              <div
                key={it.href}
                ref={(el) => { cards.current[i] = el; }}
                className="relative"
                style={{ opacity: 0, transformOrigin: "50% 0%" }}
              >
                <Link
                  href={it.href}
                  className="group relative block h-full overflow-hidden rounded-[1.25rem] border border-white/10 bg-[#120a20] shadow-[0_30px_60px_-30px_rgba(139,63,209,0.7)]"
                >
                  {it.img && (
                    <img src={it.img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-60 transition duration-[1.2s] ease-out group-hover:scale-110 group-hover:opacity-85" />
                  )}
                  <span className="sc-photo-fade absolute inset-0" />
                  <span className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white backdrop-blur-md">
                    {it.icon}
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <h3 className="font-display text-xl font-semibold">{it.title}</h3>
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-white/75">{it.text}</p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
