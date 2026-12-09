import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'sage' | 'amber' | 'coral' | 'navy' | 'neutral' | 'purple' | 'outline';
  size?: 'sm' | 'md';
  dot?: boolean;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  size = 'md',
  dot = false,
  className = '',
}) => {
  const sizeStyles = {
    sm: 'text-[11px] px-2 py-0.5 font-medium',
    md: 'text-xs px-2.5 py-1 font-medium',
  };

  const variantStyles = {
    sage: 'bg-sage-50 text-sage-800 border border-sage-200',
    amber: 'bg-amber-50 text-amber-800 border border-amber-200',
    coral: 'bg-coral-50 text-coral-800 border border-coral-200',
    navy: 'bg-navy text-paper border border-navy-light',
    purple: 'bg-purple-50 text-purple-800 border border-purple-200',
    neutral: 'bg-ink-100 text-ink-700 border border-ink-200',
    outline: 'bg-transparent text-ink-600 border border-paper-border',
  };

  const dotColors = {
    sage: 'bg-sage-500',
    amber: 'bg-amber-500',
    coral: 'bg-coral-500',
    navy: 'bg-amber-400',
    purple: 'bg-purple-500',
    neutral: 'bg-ink-400',
    outline: 'bg-ink-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotColors[variant]}`} />}
      {children}
    </span>
  );
};
