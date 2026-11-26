import { forwardRef } from 'react';
import { cn } from '../../utils/cn';

const Button = forwardRef(({ className, variant = 'primary', size = 'md', isLoading, icon: Icon, children, ...props }, ref) => {
  const variants = {
    primary: 'bg-[#991B1B] text-white hover:bg-[#7A1216] active:bg-[#680E12] shadow-sm',
    secondary: 'bg-white dark:bg-[#252A30] text-[#1C2024] dark:text-[#F5F5F5] border border-[#D1D5DB] dark:border-[#343A40] hover:bg-[#F8FAFC] dark:hover:bg-[#2D333B]',
    outline: 'border border-[#D1D5DB] dark:border-[#343A40] text-[#1C2024] dark:text-[#F5F5F5] bg-transparent hover:bg-[#FEF2F2] hover:text-[#991B1B] hover:border-[#FECACA] dark:hover:bg-[#991B1B]/20 dark:hover:text-[#FCA5A5] dark:hover:border-[#991B1B]/40',
    danger: 'bg-[#DC2626] text-white hover:bg-[#B91C1C] shadow-sm',
    success: 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm',
    warning: 'bg-amber-600 text-white hover:bg-amber-700 shadow-sm',
    ghost: 'bg-transparent text-[#64748B] dark:text-[#A1AAB5] hover:bg-[#FEF2F2] hover:text-[#991B1B] dark:hover:bg-[#252A30] dark:hover:text-[#F87171]',
    icon: 'bg-white dark:bg-[#1E2226] text-[#475569] dark:text-[#A1AAB5] border border-[#E2E8F0] dark:border-[#343A40] hover:border-[#991B1B] hover:text-[#991B1B] hover:bg-[#FEF2F2] dark:hover:border-[#F87171] dark:hover:text-[#F87171] dark:hover:bg-[#991B1B]/20',
  };

  const sizes = {
    sm: 'h-8 px-3 py-1.5 text-xs sm:text-sm',
    md: 'h-9 px-4 py-2 text-sm',
    lg: 'h-11 px-6 py-2.5 text-base',
    icon: 'h-8 w-8 p-0',
  };

  return (
    <button
      ref={ref}
      className={cn(
        'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#991B1B] focus:ring-offset-1 dark:focus:ring-offset-[#1E2226] disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
        variants[variant],
        sizes[size],
        className
      )}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : Icon ? (
        <Icon className={cn('h-4 w-4 flex-shrink-0', children ? 'mr-2' : '')} />
      ) : null}
      {children}
    </button>
  );
});

Button.displayName = 'Button';
export default Button;
