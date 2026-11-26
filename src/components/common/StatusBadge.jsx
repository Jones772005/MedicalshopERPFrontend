import { cn } from '../../utils/cn';

const StatusBadge = ({ status, className }) => {
  const getStatusStyles = () => {
    switch (status?.toLowerCase()) {
      case 'available':
      case 'active':
      case 'paid':
      case 'verified':
      case 'completed':
      case 'fulfilled':
      case 'in stock':
      case 'approved':
      case 'received':
        return 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60';
      case 'low stock':
      case 'near expiry':
      case 'pending':
      case 'warning':
      case 'partial':
      case 'ordered':
        return 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60';
      case 'out of stock':
      case 'expired':
      case 'failed':
      case 'critical':
      case 'cancelled':
      case 'overdue':
        return 'bg-red-50 dark:bg-red-950/50 text-[#991B1B] dark:text-red-300 border border-red-200 dark:border-red-800/60';
      default:
        return 'bg-slate-100 dark:bg-[#252A30] text-[#475569] dark:text-[#A1AAB5] border border-[#E2E8F0] dark:border-[#343A40]';
    }
  };

  return (
    <span className={cn("px-2.5 py-0.5 inline-flex text-[11px] leading-4 font-bold uppercase tracking-wider rounded-full", getStatusStyles(), className)}>
      {status}
    </span>
  );
};

export default StatusBadge;
