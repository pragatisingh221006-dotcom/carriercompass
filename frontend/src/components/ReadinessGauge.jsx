import { useEffect, useState } from "react";

export const ReadinessGauge = ({ score = 0, size = 200 }) => {
  const [display, setDisplay] = useState(0);
  const radius = (size - 24) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (display / 100) * circumference;

  useEffect(() => {
    let start = 0;
    const step = Math.max(1, Math.round(score / 30));
    const id = setInterval(() => {
      start += step;
      if (start >= score) {
        setDisplay(score);
        clearInterval(id);
      } else setDisplay(start);
    }, 25);
    return () => clearInterval(id);
  }, [score]);

  const color = score >= 75 ? "#10B981" : score >= 50 ? "#6366F1" : "#F59E0B";

  return (
    <div
      data-testid="readiness-gauge"
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#E2E8F0"
          strokeWidth="12"
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth="12"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1s ease-out" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          data-testid="readiness-score-value"
          className="font-display text-5xl font-bold text-slate-900"
        >
          {display}
        </span>
        <span className="text-xs uppercase tracking-[0.2em] font-bold text-slate-500 mt-1">
          / 100
        </span>
      </div>
    </div>
  );
};

export default ReadinessGauge;
