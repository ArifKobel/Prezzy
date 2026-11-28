import {
  ArrowRight,
  Circle,
  Diamond,
  Hexagon,
  Square,
  Star,
  Triangle,
} from "lucide-react";

export function ShapeIcon({ type, className }: { type: string; className?: string }) {
  switch (type) {
    case "circle":    return <Circle className={className} />;
    case "triangle":  return <Triangle className={className} />;
    case "diamond":   return <Diamond className={className} />;
    case "star":      return <Star className={className} />;
    case "hexagon":   return <Hexagon className={className} />;
    case "arrow-right": return <ArrowRight className={className} />;
    case "pill":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect x="1" y="6" width="22" height="12" rx="6" />
        </svg>
      );
    default: return <Square className={className} />;
  }
}

