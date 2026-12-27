import { cn } from "../lib/cn";

export default function ScoreBadge({ score = 0 }) {
  const num = Number(score) || 0;

  let label = "Needs Work";
  let classes = "bg-red-50 text-red-800 border-red-200";

  if (num >= 70) {
    label = "Strong";
    classes = "bg-emerald-50 text-emerald-800 border-emerald-200";
  } else if (num >= 50) {
    label = "Good Start";
    classes = "bg-amber-50 text-amber-800 border-amber-200";
  }

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border",
        classes
      )}
    >
      {label}
    </span>
  );
}
