'use client';

import React from 'react';
import { useState, useRef, useEffect } from 'react';
import { ChevronRight, ArrowUpRight } from 'lucide-react';

interface UnifiedCardProps {
  title: string;
  description: string;
  category: string;
  gradient?: string;
  visual?: React.ReactNode;
  isDefaultExpanded?: boolean;
  variant?: 'feature' | 'demo' | 'testimonial' | 'pricing';
  children?: React.ReactNode;
  expandedContent?: React.ReactNode;
  cardAccent?: string;
}

function getVariantStyles(variant: UnifiedCardProps['variant']) {
  switch (variant) {
    case 'feature':
      return {
        card: 'aspect-[2.2/1] p-6 lg:p-8',
        titleSize: 'clamp(1.25rem, 2.5vw, 1.75rem)',
        iconSize: 'w-10 h-10 lg:w-12 lg:h-12',
        visualScale: 'lg:scale-110',
      };
    case 'demo':
      return {
        card: 'p-6',
        titleSize: '1.125rem',
        iconSize: 'w-12 h-12',
        visualScale: 'scale-100',
      };
    case 'testimonial':
      return {
        card: 'p-6 lg:p-7',
        titleSize: '1.125rem',
        iconSize: 'w-10 h-10',
        visualScale: 'scale-100',
      };
    case 'pricing':
      return {
        card: 'p-6 lg:p-7',
        titleSize: '1.25rem',
        iconSize: 'w-10 h-10',
        visualScale: 'scale-100',
      };
    default:
      return {
        card: 'aspect-[2.2/1] p-6 lg:p-8',
        titleSize: 'clamp(1.25rem, 2.5vw, 1.75rem)',
        iconSize: 'w-10 h-10 lg:w-12 lg:h-12',
        visualScale: 'lg:scale-110',
      };
  }
}

export function UnifiedCard({
  title,
  description,
  category,
  gradient,
  visual,
  isDefaultExpanded = false,
  variant = 'feature',
  expandedContent,
  cardAccent = 'primary',
}: UnifiedCardProps) {
  const [isExpanded, setIsExpanded] = useState(isDefaultExpanded);
  const [isAnimated, setIsAnimated] = useState(false);
  const cardRef = useRef<HTMLElement>(null);

  const variantStyles = getVariantStyles(variant);

  useEffect(() => {
    const timer = setTimeout(() => setIsAnimated(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleClick = () => {
    if (!isDefaultExpanded) {
      setIsExpanded(!isExpanded);
    }
  };

  const gradientStyle = gradient
    ? {
        background: gradient,
        opacity: isExpanded ? 0.15 : 0.12,
      }
    : {};

  return (
    <article
      ref={cardRef}
      onClick={handleClick}
      className={
        'lp-card relative rounded-2xl overflow-hidden cursor-pointer ' +
        'transition-all duration-500 ease-out ' +
        (isExpanded ? 'z-20' : 'z-10') + ' ' +
        (variant === 'feature' ? 'lg:max-w-full' : '')
      }
      style={{
        '--mx': '50%',
        '--my': '0%',
        '--card-accent': `var(--card-accent-${cardAccent}, var(--ds-accent))`,
        opacity: isAnimated ? 1 : 0,
        transform: isAnimated ? (isExpanded ? 'translateY(-8px)' : 'translateY(0)') : 'translateY(20px)',
        transition: 'opacity 0.6s ease, transform 0.4s ease, box-shadow 0.4s ease, width 0.4s ease, height 0.4s ease',
        width: variant === 'feature' ? '100%' : 'auto',
        minHeight: variant === 'feature' ? 'auto' : undefined,
      } as React.CSSProperties}
    >
      {gradient && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none transition-opacity duration-500"
          style={gradientStyle}
        />
      )}

      <div className="relative z-10 flex flex-col flex-1">
        <div style={{ maxWidth: isExpanded ? '100%' : '55%' }}>
          <span className="lp-card-category">{category}</span>

          <h3
            className="lp-card-title"
            style={{
              fontSize: variantStyles.titleSize,
            }}
          >
            {title.split('\n').map((line, i) => (
              <React.Fragment key={i}>
                {line}
                {i < title.split('\n').length - 1 && <br />}
              </React.Fragment>
            ))}
          </h3>

          <p className="lp-card-desc" style={{ maxWidth: isExpanded ? '100%' : '80%' }}>
            {description}
          </p>
        </div>

        <div className="mt-auto pt-4 border-t" style={{ borderColor: 'rgba(255, 255, 255, 0.06)' }}>
          {isExpanded && expandedContent ? (
            <div className="space-y-2 animate-fade-in p-4" style={{ background: 'rgba(122, 14, 34, 0.04)', borderRadius: '10px', marginTop: '0.5rem' }}>
              {expandedContent}
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <button
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-semibold tracking-widest uppercase transition-all duration-200"
                style={{
                  background: isExpanded ? 'var(--ds-accent)' : 'transparent',
                  color: isExpanded ? '#fff' : 'rgba(244, 165, 176, 0.6)',
                  border: `1px solid ${isExpanded ? 'var(--ds-accent)' : 'rgba(122, 14, 34, 0.3)'}`,
                }}
                onClick={(e) => e.stopPropagation()}
              >
                LEARN MORE
                <ArrowUpRight className="h-3.5 w-3.5 flex-shrink-0" style={{ transform: 'rotate(-45deg)' }} />
              </button>

              {visual && (
                <div
                  className="absolute right-6 bottom-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{
                    pointerEvents: 'none',
                    opacity: isExpanded ? 1 : 0,
                    transform: isExpanded ? 'scale(1)' : 'scale(0.95)',
                    transition: 'opacity 0.3s ease, transform 0.3s ease',
                  }}
                >
                  <div
                    className={variantStyles.visualScale}
                    style={{ transformOrigin: 'bottom right' }}
                  >
                    {visual}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {isDefaultExpanded && !isExpanded && (
        <ChevronRight
          className="absolute right-6 top-6 h-5 w-5"
          style={{
            color: 'rgba(244, 165, 176, 0.3)',
            transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
            transition: 'transform 0.3s ease',
          }}
        />
      )}
    </article>
  );
}