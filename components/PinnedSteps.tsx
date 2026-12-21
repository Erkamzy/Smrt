"use client";

import { useState } from "react";
import { useScrollProgress } from "./ScrollVar";

export type Step = { icon: React.ReactNode; title: string; text: string };

// Том дэлгэцэд секц наалдаж, гүйлгэх тусам алхмууд нэг нэгээрээ солигдоно.
// Жижиг дэлгэцэд энгийн жагсаалтаар (page.tsx дахь grid) харагдана.
export default function PinnedSteps({ steps, head }: { steps: Step[]; head: React.ReactNode }) {
  const [active, setActive] = useState(0);
  const ref = useScrollProgress<HTMLDivElement>(
    (p) => setActive(Math.min(steps.length - 1, Math.floor(p * steps.length))),
    { mode: "pin" }
  );

  return (
    <div ref={ref} className="relative" style={{ height: `${steps.length * 70 + 60}vh`, "--p": 0 } as React.CSSProperties}>
      <div className="sticky top-0 flex h-screen items-center">
        <div className="grid w-full items-center gap-16 lg:grid-cols-2">
          <div>
            {head}
            <ol className="mt-12 space-y-1">
              {steps.map((s, i) => (
                <li
                  key={s.title}
                  className={`font-display flex items-center gap-4 text-lg font-semibold transition-all duration-500 ${
                    i === active ? "translate-x-2 text-[var(--fg)]" : "u-mute"
                  }`}
                >
                  <span className="font-mono text-xs">0{i + 1}</span>
                  {s.title}
                </li>
              ))}
            </ol>
            {/* Явцын зураас */}
            <div className="mt-8 h-0.5 w-full max-w-xs overflow-hidden rounded bg-[var(--line)]">
              <div className="sc-pin-bar h-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-2)]" />
            </div>
          </div>

          <div className="relative h-[22rem]">
            {steps.map((s, i) => (
              <div
                key={s.title}
                data-state={i < active ? "past" : i === active ? "active" : "next"}
                className="sc-pin-card sc-card absolute inset-0 flex flex-col justify-between p-10"
                aria-hidden={i !== active || undefined}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-7xl font-semibold text-[var(--accent)]">0{i + 1}</span>
                  <span className="u-accent">{s.icon}</span>
                </div>
                <div>
                  <h3 className="font-display text-3xl font-semibold">{s.title}</h3>
                  <p className="u-soft mt-4 text-lg leading-relaxed">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
