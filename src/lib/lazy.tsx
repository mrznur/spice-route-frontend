'use client';

import { useState, useEffect, useRef, type ReactNode } from 'react';

interface LazyOptions {
  loading?: ReactNode;
  delay?: number;
}

export function lazy<T extends React.ComponentType<Record<string, unknown>>>(
  importFn: () => Promise<{ default: T }>,
  options: LazyOptions = {}
) {
  const { loading = null, delay = 0 } = options;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const LazyComponent = (props: any) => {
    const [Component, setComponent] = useState<T | null>(null);
    const [showLoading, setShowLoading] = useState(false);

    useEffect(() => {
      let mounted = true;
      const timer = setTimeout(async () => {
        try {
          const mod = await importFn();
          if (mounted) {
            setComponent(() => mod.default);
          }
        } catch (error) {
          console.error('Failed to load component:', error);
        }
      }, delay);

      if (delay > 0) {
        setShowLoading(true);
      }

      return () => {
        mounted = false;
        clearTimeout(timer);
      };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (!Component) {
      if (showLoading && loading) {
        return <>{loading}</>;
      }
      return <div style={{ minHeight: 100 }} />;
    }

    return <Component {...props} />;
  };

  LazyComponent.displayName = `Lazy(${importFn.name || 'Component'})`;
  return LazyComponent;
}

export function LazySection({
  children,
  fallback = <div style={{ minHeight: 200 }} />,
  threshold = 0.1,
  rootMargin = '100px',
}: {
  children: ReactNode;
  fallback?: ReactNode;
  threshold?: number;
  rootMargin?: string;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold, rootMargin]);

  return (
    <div ref={ref}>
      {isVisible ? children : fallback}
    </div>
  );
}

export function SuspenseWrapper({
  children,
}: {
  children: ReactNode;
}) {
  return <>{children}</>;
}