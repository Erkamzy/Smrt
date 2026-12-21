"use client";

import { useEffect, useRef, useState } from "react";

// Гарчгийн үг бүр доороос ээлжлэн "гарч" ирнэ.
// parts: [энгийн текст, тодруулах текст] гэх мэт хэсгүүд; className нь тухайн хэсгийн үгсэд үйлчилнэ.
export default function RiseText({ parts }: { parts: { text: string; className?: string }[] }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  let w = 0;
  return (
    <span ref={ref} data-shown={shown || undefined}>
      {parts.map((part, pi) =>
        part.text.split(/\s+/).filter(Boolean).map((word, i) => (
          <span key={`${pi}-${i}`}>
            <span className="sc-rise-word">
              <span className={part.className} style={{ "--w": w++ } as React.CSSProperties}>
                {word}
              </span>
            </span>{" "}
          </span>
        ))
      )}
    </span>
  );
}
