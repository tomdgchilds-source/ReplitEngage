import { useState, useEffect, useRef } from 'react';

export function useAutoMinimize(initialExpanded: boolean = true) {
  const [isExpanded, setIsExpanded] = useState(initialExpanded);
  const cardRef = useRef<HTMLDivElement>(null);

  // Auto-minimize on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (isExpanded && cardRef.current) {
        const rect = cardRef.current.getBoundingClientRect();
        const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
        
        // Only minimize when the ENTIRE card is completely out of view
        const isCompletelyAboveViewport = rect.bottom < 0;
        const isCompletelyBelowViewport = rect.top > viewportHeight;
        const isCompletelyOutOfView = isCompletelyAboveViewport || isCompletelyBelowViewport;
        
        // If entire card is out of view, minimize it
        if (isCompletelyOutOfView) {
          setIsExpanded(false);
        }
      }
    };

    if (isExpanded) {
      window.addEventListener('scroll', handleScroll, { passive: true });
      return () => window.removeEventListener('scroll', handleScroll);
    }
  }, [isExpanded]);

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return {
    isExpanded,
    setIsExpanded,
    toggleExpanded,
    cardRef,
  };
}