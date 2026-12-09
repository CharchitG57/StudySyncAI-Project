import React from 'react';
import { ExamTrendTopic } from '../../types';

interface TrendChartProps {
  topics: ExamTrendTopic[];
  onSelectTopic?: (topic: string) => void;
}

export const TrendChart: React.FC<TrendChartProps> = ({ topics, onSelectTopic }) => {
  if (!topics || topics.length === 0) {
    return <p className="text-xs text-ink-500 italic">Upload past papers to view topic frequency analysis.</p>;
  }

  const maxAppearances = Math.max(...topics.map((t) => t.appeared_in), 1);

  return (
    <div className="space-y-3.5">
      {topics.map((t, idx) => {
        const percentage = Math.round((t.appeared_in / maxAppearances) * 100);
        return (
          <div
            key={idx}
            onClick={() => onSelectTopic && onSelectTopic(t.topic)}
            className={`group rounded-lg p-2 transition-all ${
              onSelectTopic ? 'cursor-pointer hover:bg-paper-desk' : ''
            }`}
          >
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-medium text-navy group-hover:text-amber-700 transition-colors truncate">
                {t.topic}
              </span>
              <span className="text-[11px] font-semibold text-ink-600 ml-2 flex-shrink-0">
                {t.appeared_in} {t.appeared_in === 1 ? 'exam paper' : 'exam papers'}
              </span>
            </div>
            {/* Frequency Bar */}
            <div className="w-full bg-paper-border/60 rounded-full h-2 overflow-hidden">
              <div
                className="bg-amber-500 h-2 rounded-full transition-all duration-700 group-hover:bg-amber-600"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
