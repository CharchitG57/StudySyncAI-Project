import React from 'react';

interface CircularProgressProps {
  size?: number;
  strokeWidth?: number;
  progress: number; // 0 to 100
  status: 'focused' | 'distracted' | 'reset' | 'completed' | 'paused';
  children?: React.ReactNode;
}

export const CircularProgress: React.FC<CircularProgressProps> = ({
  size = 280,
  strokeWidth = 10,
  progress,
  status,
  children,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const colorConfig = {
    focused: {
      stroke: '#5C8374', // sage green
      bgStroke: '#DFEAE5',
      glow: 'shadow-[0_0_30px_-5px_rgba(92,131,116,0.3)]',
    },
    distracted: {
      stroke: '#E4626F', // soft coral
      bgStroke: '#FBE4E6',
      glow: 'shadow-[0_0_35px_0_rgba(228,98,111,0.4)] animate-pulse',
    },
    reset: {
      stroke: '#D14553',
      bgStroke: '#FDF2F3',
      glow: '',
    },
    completed: {
      stroke: '#E8A33D', // amber
      bgStroke: '#F9ECCF',
      glow: 'shadow-[0_0_30px_-5px_rgba(232,163,61,0.3)]',
    },
    paused: {
      stroke: '#E8A33D', // amber
      bgStroke: '#F9ECCF',
      glow: '',
    },
  };

  const current = colorConfig[status];

  return (
    <div className={`relative flex items-center justify-center rounded-full ${current.glow} transition-all duration-500`}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Track Background */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={current.bgStroke}
          strokeWidth={strokeWidth}
          fill="transparent"
          className="transition-colors duration-500"
        />
        {/* Progress Arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={current.stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      {/* Centered Content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        {children}
      </div>
    </div>
  );
};
