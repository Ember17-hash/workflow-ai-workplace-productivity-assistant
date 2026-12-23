import { useEffect, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

const COLORS = ["bg-primary", "bg-primary-glow", "bg-primary-soft", "bg-warning", "bg-success"];

type Piece = { id: number; color: string; round: boolean; style: CSSProperties };

function makePieces(): Piece[] {
  return Array.from({ length: 32 }, (_, id) => {
    const size = 6 + Math.random() * 6;
    return {
      id,
      color: COLORS[id % COLORS.length] ?? "bg-primary",
      round: id % 3 === 0,
      style: {
        left: `${Math.random() * 100}%`,
        width: size,
        height: size * (0.6 + Math.random() * 0.8),
        animationDelay: `${Math.random() * 0.5}s`,
        animationDuration: `${1.8 + Math.random() * 1.1}s`,
        "--confetti-drift": `${(Math.random() - 0.5) * 160}px`,
        "--confetti-spin": `${(Math.random() - 0.5) * 900}deg`,
      } as CSSProperties,
    };
  });
}

/** A short, gentle shower from the top of the screen. Plays once each time `burst` goes up. */
export function Confetti({ burst }: { burst: number }) {
  const [pieces, setPieces] = useState<Piece[]>([]);

  useEffect(() => {
    if (burst === 0) return;
    setPieces(makePieces());
    const id = setTimeout(() => setPieces([]), 3600);
    return () => clearTimeout(id);
  }, [burst]);

  if (pieces.length === 0) return null;
  return (
    <div
      aria-hidden="true"
      data-testid="confetti"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {pieces.map((p) => (
        <span
          key={p.id}
          className={cn("confetti-piece absolute top-0 block opacity-0", p.color, p.round ? "rounded-full" : "rounded-xs")}
          style={p.style}
        />
      ))}
    </div>
  );
}
