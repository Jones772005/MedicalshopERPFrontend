import { isValidElement } from 'react';
import { Card, CardContent } from './Card';
import { cn } from '../../utils/cn';
import { resolveStatCardIcon } from '../../utils/statCardIcons';

const StatCard = ({ title, value, icon, trend, trendValue, color }) => {
  // Resolve auto-icon from title when no explicit icon is provided
  const derived = resolveStatCardIcon(title);

  // Determine the icon to render:
  // 1. Explicit icon prop (component ref or JSX element) wins
  // 2. Otherwise use the title-derived icon
  const IconComponent = icon || derived.icon;

  // Determine if the icon is a JSX element (e.g. <Activity className="..." />)
  // vs a component reference (e.g. Activity)
  const isJsxElement = isValidElement(IconComponent);

  // Determine color: explicit prop wins, then derived fallback
  const resolvedColor = color || derived.color;

  return (
    <Card>
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-center justify-between space-x-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B] dark:text-[#A1AAB5] mb-1 truncate">{title}</p>
            <h4 className="text-xl sm:text-2xl font-bold text-[#1C2024] dark:text-[#F5F5F5] tracking-tight tabular-nums truncate">{value}</h4>
          </div>
          {IconComponent && (
            <div className={cn(
              "p-2.5 rounded-lg flex items-center justify-center shrink-0 border",
              (resolvedColor === 'primary' || resolvedColor === 'rose') && "bg-[#FEF2F2] dark:bg-[#991B1B]/25 text-[#991B1B] dark:text-[#FCA5A5] border-[#FECACA]/70 dark:border-[#991B1B]/40",
              (resolvedColor === 'info' || resolvedColor === 'blue') && "bg-slate-100 dark:bg-[#252A30] text-[#1C2024] dark:text-[#F5F5F5] border-[#E2E8F0] dark:border-[#343A40]",
              (resolvedColor === 'success' || resolvedColor === 'emerald') && "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200/70 dark:border-emerald-800/50",
              (resolvedColor === 'warning' || resolvedColor === 'amber') && "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200/70 dark:border-amber-800/50",
              resolvedColor === 'danger' && "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 border-red-200/70 dark:border-red-800/50",
            )}>
              {isJsxElement
                ? IconComponent
                : <IconComponent className="w-5 h-5" />
              }
            </div>
          )}
        </div>
        {trend && trend !== 'neutral' && trendValue && (
          <div className="mt-3 flex items-center text-xs sm:text-sm">
            <span className={cn(
              "font-medium mr-2",
              trend === 'up' ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
            )}>
              {trend === 'up' ? '↑' : '↓'} {trendValue}
            </span>
            <span className="text-[#64748B] dark:text-[#A1AAB5]">vs last month</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default StatCard;

