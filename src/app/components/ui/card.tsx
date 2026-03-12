import React, { HTMLAttributes, forwardRef } from 'react';
import { cn } from './Button';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  glass?: boolean;
  floating?: boolean;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, glass, floating, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          // Base: clean white floating panel
          'rounded-2xl overflow-hidden',
          // Default card surface
          !glass
            ? 'surface-card'
            : 'bg-white/60 backdrop-blur-xl border border-white/50 shadow-[0_4px_24px_rgba(0,0,0,0.07)]',
          // Optional hover-lift
          floating !== false && 'card-hover',
          className
        )}
        {...props}
      />
    );
  }
);

Card.displayName = 'Card';
