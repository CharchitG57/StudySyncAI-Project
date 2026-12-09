import React from 'react';
import { TopicPerformance } from '../../types';

interface KnowledgeRadarProps {
  topics: TopicPerformance[];
  onPracticeTopic?: (topic: string) => void;
}

export const KnowledgeRadar: React.FC<KnowledgeRadarProps> = ({ topics, onPracticeTopic }) => {
  if (!topics || topics.length === 0) {
    return <p className="text-xs text-ink-500 italic">No topic evaluations recorded yet.</p>;
  }

  // Calculate coordinates for SVG radar chart if 3+ topics
  const size = 260;
  const center = size / 2;
  const radius = size * 0.38;
  const count = Math.max(topics.length, 3);

  const getCoordinates = (index: number, value: number) => {
    const angle = (Math.PI * 2 / count) * index - Math.PI / 2;
    const distance = (value / 100) * radius;
    const x = center + distance * Math.cos(angle);
    const y = center + distance * Math.sin(angle);
    return { x, y };
  };

  const radarPoints = topics.map((t, idx) => {
    const { x, y } = getCoordinates(idx, t.percentage);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="flex flex-col items-center">
      {/* Visual SVG Spider / Radar Chart */}
      <div className="relative w-[260px] h-[260px] flex items-center justify-center">
        <svg width={size} height={size} className="overflow-visible">
          {/* Concentric grid circles (25%, 50%, 75%, 100%) */}
          {[0.25, 0.5, 0.75, 1].map((level, i) => (
            <circle
              key={i}
              cx={center}
              cy={center}
              r={radius * level}
              fill="none"
              stroke="#E8E4DC"
              strokeWidth="1"
              strokeDasharray={level < 1 ? '3 3' : 'none'}
            />
          ))}

          {/* Radial Axis Lines */}
          {topics.map((_, i) => {
            const { x, y } = getCoordinates(i, 100);
            return (
              <line
                key={i}
                x1={center}
                y1={center}
                x2={x}
                y2={y}
                stroke="#E8E4DC"
                strokeWidth="1"
              />
            );
          })}

          {/* Shaded Mastery Polygon */}
          <polygon
            points={radarPoints}
            fill="rgba(232, 163, 61, 0.25)"
            stroke="#E8A33D"
            strokeWidth="2"
            className="transition-all duration-500"
          />

          {/* Topic Data Points */}
          {topics.map((t, i) => {
            const { x, y } = getCoordinates(i, t.percentage);
            const isWeak = t.status === 'Weak' || t.status === 'Very Weak';
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r="4.5"
                fill={isWeak ? '#E4626F' : '#5C8374'}
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
            );
          })}
        </svg>

        {/* Floating Topic Labels */}
        {topics.map((t, i) => {
          const { x, y } = getCoordinates(i, 118);
          return (
            <div
              key={i}
              className="absolute text-[10px] font-semibold text-navy max-w-[80px] text-center truncate transform -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${x}px`, top: `${y}px` }}
              title={t.topic}
            >
              {t.topic}
            </div>
          );
        })}
      </div>

      {/* Mini Mastery Legend */}
      <div className="flex items-center gap-4 mt-4 text-[11px] text-ink-600">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-sage-500" />
          Mastered (≥60%)
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-coral-500" />
          Gap Area (&lt;60%)
        </span>
      </div>
    </div>
  );
};
