interface RiskGaugeProps {
  score: number;
}

export function RiskGauge({ score }: RiskGaugeProps) {
  const getColor = (value: number) => {
    if (value >= 80) return '#dc2626';
    if (value >= 60) return '#ea580c';
    if (value >= 30) return '#ca8a04';
    return '#16a34a';
  };

  const getLabel = (value: number) => {
    if (value >= 80) return 'Critical';
    if (value >= 60) return 'High';
    if (value >= 30) return 'Medium';
    return 'Low';
  };

  const color = getColor(score);
  const rotation = (score / 100) * 180 - 90;

  return (
    <div className="relative w-48 h-24 mx-auto">
      <svg viewBox="0 0 200 100" className="w-full h-full">
        {/* Background arc */}
        <path
          d="M 20 100 A 80 80 0 0 1 180 100"
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="20"
          strokeLinecap="round"
        />
        {/* Value arc */}
        <path
          d="M 20 100 A 80 80 0 0 1 180 100"
          fill="none"
          stroke={color}
          strokeWidth="20"
          strokeLinecap="round"
          strokeDasharray={`${(score / 100) * 251} 251`}
          className="transition-all duration-1000"
        />
        {/* Needle */}
        <g transform={`rotate(${rotation}, 100, 100)`}>
          <line
            x1="100"
            y1="100"
            x2="100"
            y2="30"
            stroke="#374151"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="100" cy="100" r="8" fill="#374151" />
        </g>
      </svg>
      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 text-center">
        <div className="text-3xl font-bold" style={{ color }}>{Math.round(score)}</div>
        <div className="text-sm text-muted-foreground">{getLabel(score)} Risk</div>
      </div>
    </div>
  );
}
