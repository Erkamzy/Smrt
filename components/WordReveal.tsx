import ScrollVar from "./ScrollVar";

// Гүйлгэх тусам үг бүр бүдэгээс тод болж ээлжлэн "асна".
// Үгийн тод байдал: clamp(0.18, p·n − i + 1, 1) — бүгд CSS дээр тооцогдоно.
export default function WordReveal({
  text,
  className = "",
  from = 0.9,
  to = 0.35,
}: {
  text: string;
  className?: string;
  from?: number;
  to?: number;
}) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <ScrollVar from={from} to={to} className={className} style={{ "--n": words.length } as React.CSSProperties}>
      <p>
        {words.map((w, i) => (
          <span key={i} className="sc-word" style={{ "--i": i } as React.CSSProperties}>
            {w}{" "}
          </span>
        ))}
      </p>
    </ScrollVar>
  );
}
