export default function ScoreGauge({ score = 0 }) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = 42;
  const stroke = 8;
  const normalizedRadius = radius - stroke / 2;
  const circumference = Math.PI * normalizedRadius;
  const strokeDashoffset = circumference - (safeScore / 100) * circumference;

  const strokeColor =
    safeScore >= 70 ? "#16a34a" : safeScore >= 50 ? "#d97706" : "#ec4899";

  return (
    <div className="relative inline-flex flex-col items-center justify-end w-28 h-16 shrink-0">
      <svg width={radius * 2} height={radius + 6} viewBox={`0 0 ${radius * 2} ${radius + 6}`}>
        <path
          d={`M ${stroke / 2} ${radius} A ${normalizedRadius} ${normalizedRadius} 0 0 1 ${radius * 2 - stroke / 2} ${radius}`}
          fill="transparent"
          stroke="#e2e8f0"
          strokeWidth={stroke}
          strokeLinecap="round"
        />
        <path
          d={`M ${stroke / 2} ${radius} A ${normalizedRadius} ${normalizedRadius} 0 0 1 ${radius * 2 - stroke / 2} ${radius}`}
          fill="transparent"
          stroke={strokeColor}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.5s ease" }}
        />
      </svg>
      <span className="absolute bottom-0.5 text-sm font-extrabold text-slate-900">
        {Math.round(safeScore)}/100
      </span>
    </div>
  );
}
