// Performance optimization utilities
import React from 'react';

// Debounce function for input handling
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

// Throttle function for scroll and resize events
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

// Memoization for expensive calculations
export const memoize = <T extends (...args: any[]) => any>(
  fn: T
): ((...args: Parameters<T>) => ReturnType<T>) => {
  const cache = new Map();
  return (...args: Parameters<T>): ReturnType<T> => {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      return cache.get(key);
    }
    const result = fn(...args);
    cache.set(key, result);
    return result;
  };
};

// Lazy loading utility
export const lazyLoad = (importFn: () => Promise<any>) => {
  return React.lazy(importFn);
};

// Intersection Observer for lazy loading
export const useIntersectionObserver = (
  ref: React.RefObject<HTMLElement>,
  options: IntersectionObserverInit = {}
) => {
  const [isIntersecting, setIsIntersecting] = React.useState(false);

  React.useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsIntersecting(entry.isIntersecting);
      },
      options
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [ref, options]);

  return isIntersecting;
};

// Performance monitoring
export const performanceMonitor = {
  start: (name: string) => {
    performance.mark(`${name}-start`);
  },
  end: (name: string) => {
    performance.mark(`${name}-end`);
    performance.measure(name, `${name}-start`, `${name}-end`);
    const measure = performance.getEntriesByName(name)[0];
    console.log(`${name} took ${measure.duration}ms`);
    return measure.duration;
  },
  clear: () => {
    performance.clearMarks();
    performance.clearMeasures();
  }
};

// Bundle size optimization
export const optimizeBundle = {
  // Tree shaking helper
  importOnly: (module: any, keys: string[]) => {
    return keys.reduce((acc, key) => {
      if (module[key]) {
        acc[key] = module[key];
      }
      return acc;
    }, {} as any);
  },
  
  // Dynamic imports
  dynamicImport: async (path: string) => {
    try {
      const module = await import(path);
      return module.default || module;
    } catch (error) {
      console.error(`Failed to load module: ${path}`, error);
      return null;
    }
  }
};

// Memory management
export const memoryManager = {
  // Clean up large objects
  cleanup: (obj: any) => {
    if (obj && typeof obj === 'object') {
      Object.keys(obj).forEach(key => {
        delete obj[key];
      });
    }
  },
  
  // Check memory usage
  getMemoryUsage: () => {
    if ('memory' in performance) {
      return (performance as any).memory;
    }
    return null;
  }
};

// React performance optimizations
export const reactOptimizations = {
  // Memo wrapper for expensive components
  memo: <P extends object>(
    Component: React.ComponentType<P>,
    areEqual?: (prevProps: P, nextProps: P) => boolean
  ) => {
    return React.memo(Component, areEqual);
  },
  
  // Callback memoization
  useCallback: <T extends (...args: any[]) => any>(
    callback: T,
    deps: React.DependencyList
  ) => {
    return React.useCallback(callback, deps);
  },
  
  // Value memoization
  useMemo: <T>(factory: () => T, deps: React.DependencyList) => {
    return React.useMemo(factory, deps);
  }
};

// Image optimization
export const imageOptimization = {
  // Lazy load images
  lazyLoadImage: (src: string, placeholder?: string) => {
    const [imageSrc, setImageSrc] = React.useState(placeholder || '');
    const [isLoaded, setIsLoaded] = React.useState(false);

    React.useEffect(() => {
      const img = new Image();
      img.onload = () => {
        setImageSrc(src);
        setIsLoaded(true);
      };
      img.src = src;
    }, [src]);

    return { imageSrc, isLoaded };
  },
  
  // Progressive image loading
  progressiveLoad: (lowResSrc: string, highResSrc: string) => {
    const [currentSrc, setCurrentSrc] = React.useState(lowResSrc);
    const [isHighResLoaded, setIsHighResLoaded] = React.useState(false);

    React.useEffect(() => {
      const img = new Image();
      img.onload = () => {
        setCurrentSrc(highResSrc);
        setIsHighResLoaded(true);
      };
      img.src = highResSrc;
    }, [highResSrc]);

    return { currentSrc, isHighResLoaded };
  }
};

// Network optimization
export const networkOptimization = {
  // Request batching
  batchRequests: (requests: (() => Promise<any>)[], batchSize: number = 5) => {
    const batches = [];
    for (let i = 0; i < requests.length; i += batchSize) {
      batches.push(requests.slice(i, i + batchSize));
    }
    
    return Promise.all(
      batches.map(batch => 
        Promise.all(batch.map(request => request()))
      )
    );
  },
  
  // Request caching
  createCache: (ttl: number = 300000) => { // 5 minutes default
    const cache = new Map();
    
    return {
      get: (key: string) => {
        const item = cache.get(key);
        if (item && Date.now() - item.timestamp < ttl) {
          return item.data;
        }
        cache.delete(key);
        return null;
      },
      set: (key: string, data: any) => {
        cache.set(key, {
          data,
          timestamp: Date.now()
        });
      },
      clear: () => cache.clear()
    };
  }
};

export default {
  debounce,
  throttle,
  memoize,
  lazyLoad,
  useIntersectionObserver,
  performanceMonitor,
  optimizeBundle,
  memoryManager,
  reactOptimizations,
  imageOptimization,
  networkOptimization
};
