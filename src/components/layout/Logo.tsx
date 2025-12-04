'use client';

import { cn } from '@/lib/utils';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showText?: boolean;
}

export function Logo({ size = 'md', className, showText = true }: LogoProps) {
  const sizes = {
    sm: { logo: 'h-6', text: 'text-lg' },
    md: { logo: 'h-8', text: 'text-xl' },
    lg: { logo: 'h-12', text: 'text-3xl' },
  };

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {/* Logo Icon */}
      <div className={cn('relative', sizes[size].logo)}>
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={cn('h-full w-auto')}
        >
          {/* Background glow */}
          <defs>
            <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00D4FF" />
              <stop offset="100%" stopColor="#00FF88" />
            </linearGradient>
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          
          {/* Main shape - stylized F */}
          <path
            d="M8 6h24a2 2 0 012 2v4a2 2 0 01-2 2H16v6h12a2 2 0 012 2v4a2 2 0 01-2 2H16v6a2 2 0 01-2 2h-4a2 2 0 01-2-2V8a2 2 0 012-2z"
            fill="url(#logoGradient)"
            filter="url(#glow)"
          />
          
          {/* Accent dots */}
          <circle cx="30" cy="10" r="3" fill="#00FF88" opacity="0.8" />
          <circle cx="30" cy="24" r="2" fill="#00D4FF" opacity="0.6" />
        </svg>
      </div>

      {/* Text */}
      {showText && (
        <div className="flex flex-col leading-none">
          <span className={cn(
            'font-display font-bold tracking-tight text-white',
            sizes[size].text
          )}>
            FAKiNi
          </span>
          <span className={cn(
            'font-display font-light tracking-widest text-neon-blue',
            size === 'sm' ? 'text-[10px]' : size === 'md' ? 'text-xs' : 'text-sm'
          )}>
            PAY
          </span>
        </div>
      )}
    </div>
  );
}

// Simplified logo for favicon/small contexts
export function LogoIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('h-8 w-8', className)}
    >
      <defs>
        <linearGradient id="iconGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00D4FF" />
          <stop offset="100%" stopColor="#00FF88" />
        </linearGradient>
      </defs>
      <path
        d="M8 6h24a2 2 0 012 2v4a2 2 0 01-2 2H16v6h12a2 2 0 012 2v4a2 2 0 01-2 2H16v6a2 2 0 01-2 2h-4a2 2 0 01-2-2V8a2 2 0 012-2z"
        fill="url(#iconGradient)"
      />
    </svg>
  );
}
