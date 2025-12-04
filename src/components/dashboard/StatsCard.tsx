'use client';

import { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string;
  icon: ReactNode;
  trend?: {
    value: number;
    label: string;
  };
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}

export function StatsCard({
  title,
  value,
  icon,
  trend,
  variant = 'default',
  className,
}: StatsCardProps) {
  const variantStyles = {
    default: 'from-fakini-card to-fakini-darker border-fakini-border',
    success: 'from-green-500/10 to-fakini-darker border-green-500/20',
    warning: 'from-yellow-500/10 to-fakini-darker border-yellow-500/20',
    danger: 'from-red-500/10 to-fakini-darker border-red-500/20',
    info: 'from-blue-500/10 to-fakini-darker border-blue-500/20',
  };

  const iconStyles = {
    default: 'bg-neon-blue/10 text-neon-blue',
    success: 'bg-green-500/10 text-green-400',
    warning: 'bg-yellow-500/10 text-yellow-400',
    danger: 'bg-red-500/10 text-red-400',
    info: 'bg-blue-500/10 text-blue-400',
  };

  const getTrendIcon = () => {
    if (!trend) return null;
    if (trend.value > 0) return <TrendingUp className="h-4 w-4" />;
    if (trend.value < 0) return <TrendingDown className="h-4 w-4" />;
    return <Minus className="h-4 w-4" />;
  };

  const getTrendColor = () => {
    if (!trend) return '';
    if (trend.value > 0) return 'text-green-400';
    if (trend.value < 0) return 'text-red-400';
    return 'text-gray-400';
  };

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl border bg-gradient-to-br p-6',
        variantStyles[variant],
        className
      )}
    >
      {/* Background decoration */}
      <div className="absolute top-0 right-0 -mt-4 -mr-4 h-24 w-24 rounded-full bg-gradient-to-br from-white/5 to-transparent blur-2xl" />

      <div className="relative flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-400 mb-1">{title}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
          
          {trend && (
            <div className={cn('flex items-center gap-1 mt-2 text-sm', getTrendColor())}>
              {getTrendIcon()}
              <span className="font-medium">
                {trend.value > 0 ? '+' : ''}
                {trend.value.toFixed(1)}%
              </span>
              <span className="text-gray-500">{trend.label}</span>
            </div>
          )}
        </div>

        <div className={cn('p-3 rounded-lg', iconStyles[variant])}>
          {icon}
        </div>
      </div>
    </div>
  );
}

interface MiniStatsProps {
  label: string;
  value: string | number;
  subValue?: string;
  className?: string;
}

export function MiniStats({ label, value, subValue, className }: MiniStatsProps) {
  return (
    <div className={cn('text-center', className)}>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-xs text-gray-500 mt-1">{label}</p>
      {subValue && (
        <p className="text-xs text-gray-400 mt-0.5">{subValue}</p>
      )}
    </div>
  );
}
