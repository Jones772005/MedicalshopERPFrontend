import { forwardRef, isValidElement } from 'react';
import { cn } from '../../utils/cn';

const Input = forwardRef(({ className, label, error, required, icon: Icon, ...props }, ref) => {
  const hasAsterisk = typeof label === 'string' && label.includes('*');
  const isIconElement = isValidElement(Icon);

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-[#1C2024] dark:text-[#E2E8F0] mb-1">
          {label}
          {required && !hasAsterisk && <span className="text-[#991B1B] dark:text-[#F87171] ml-1">*</span>}
        </label>
      )}
      <div className="relative flex items-center">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#64748B] dark:text-[#A1AAB5]">
            {isIconElement ? Icon : <Icon className="h-4 w-4" />}
          </div>
        )}
        <input
          ref={ref}
          required={required}
          className={cn(
            "flex h-10 w-full rounded-lg border border-[#E2E8F0] dark:border-[#343A40] bg-white dark:bg-[#141619] px-3 py-2 text-sm text-[#1C2024] dark:text-[#F5F5F5] placeholder:text-[#94A3B8] dark:placeholder:text-[#7C8591] focus:outline-none focus:ring-2 focus:ring-[#991B1B] focus:border-[#991B1B] disabled:cursor-not-allowed disabled:opacity-50 transition-colors",
            Icon && "pl-9",
            error && "border-red-500 focus:ring-red-500 dark:border-red-500 dark:focus:ring-red-500",
            className
          )}
          {...props}
        />
      </div>
      {error && (
        <p className="mt-1 text-sm text-red-500 dark:text-red-400">{error}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;
