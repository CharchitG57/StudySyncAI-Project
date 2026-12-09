import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'sage' | 'coral' | 'navy';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none';

  const sizeStyles = {
    sm: 'text-xs px-2.5 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2 gap-2',
    lg: 'text-base px-5 py-2.5 gap-2.5',
  };

  const variantStyles = {
    primary: 'bg-amber-500 hover:bg-amber-600 text-navy-dark font-semibold shadow-sm focus:ring-amber-500 border border-amber-600/20 active:translate-y-px',
    secondary: 'bg-paper-desk hover:bg-paper-border text-navy font-medium border border-paper-border focus:ring-navy',
    outline: 'bg-transparent border border-paper-border hover:bg-paper-desk text-navy focus:ring-amber-500',
    ghost: 'bg-transparent hover:bg-black/5 text-ink-700 hover:text-navy focus:ring-navy',
    sage: 'bg-sage-500 hover:bg-sage-600 text-white font-medium focus:ring-sage-500 shadow-sm',
    coral: 'bg-coral-500 hover:bg-coral-600 text-white font-medium focus:ring-coral-500 shadow-sm',
    navy: 'bg-navy hover:bg-navy-light text-paper font-medium focus:ring-navy shadow-sm',
  };

  return (
    <button
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        leftIcon
      )}
      <span>{children}</span>
      {!isLoading && rightIcon}
    </button>
  );
};
