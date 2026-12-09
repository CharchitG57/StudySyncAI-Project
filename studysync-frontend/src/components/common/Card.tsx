import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  hoverLift?: boolean;
  paper?: boolean;
  className?: string;
}

export const Card: React.FC<CardProps> = ({
  children,
  hoverLift = false,
  paper = false,
  className = '',
  ...props
}) => {
  return (
    <div
      className={`
        rounded-xl border transition-all duration-200
        ${paper ? 'bg-paper-desk border-paper-border' : 'bg-white border-paper-border shadow-subtle'}
        ${hoverLift ? 'hover-lift cursor-pointer' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<{
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}> = ({ title, description, action, className = '' }) => {
  return (
    <div className={`p-5 pb-3 flex items-start justify-between gap-4 ${className}`}>
      <div>
        <h3 className="font-serif text-lg font-semibold text-navy leading-snug">{title}</h3>
        {description && <p className="text-xs text-ink-500 mt-1 leading-relaxed">{description}</p>}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
};

export const CardContent: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => {
  return <div className={`p-5 pt-2 ${className}`}>{children}</div>;
};

export const CardFooter: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => {
  return (
    <div className={`p-4 pt-3 border-t border-paper-border/60 bg-paper-desk/30 rounded-b-xl flex items-center justify-between gap-3 text-xs ${className}`}>
      {children}
    </div>
  );
};
