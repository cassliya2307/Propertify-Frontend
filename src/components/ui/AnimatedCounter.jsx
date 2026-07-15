import React, { useState, useEffect, useRef } from 'react';

function AnimatedCounter({ value, duration = 1500, decimals, prefix, suffix }) {
  const [count, setCount] = useState(0);
  const countRef = useRef(0);
  const elementRef = useRef(null);
  const hasAnimated = useRef(false);
  const animationFrameRef = useRef(null);

  // Parse if string
  const strVal = String(value);
  const numericValue = parseFloat(strVal.replace(/[^0-9.-]+/g, '')) || 0;
  
  // Auto-detect prefix/suffix if not provided
  let autoPrefix = '';
  let autoSuffix = '';
  let autoDecimals = 0;

  const match = strVal.match(/^([^0-9.-]*)([0-9.,-]+)([^0-9]*)$/);
  if (match) {
    autoPrefix = match[1];
    autoSuffix = match[3];
    const numStr = match[2];
    if (numStr.includes('.')) {
      autoDecimals = numStr.split('.')[1].length;
    }
  }

  const finalPrefix = prefix !== undefined ? prefix : autoPrefix;
  const finalSuffix = suffix !== undefined ? suffix : autoSuffix;
  const finalDecimals = decimals !== undefined ? decimals : autoDecimals;

  useEffect(() => {
    const animateTo = (targetValue) => {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) {
        setCount(targetValue);
        countRef.current = targetValue;
        return;
      }

      let startTimestamp = null;
      const startValue = countRef.current;
      const change = targetValue - startValue;

      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }

      const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        
        // Ease-out cubic
        const easeOutProgress = 1 - Math.pow(1 - progress, 3);
        
        const currentValue = startValue + easeOutProgress * change;
        setCount(currentValue);
        countRef.current = currentValue;
        
        if (progress < 1) {
          animationFrameRef.current = window.requestAnimationFrame(step);
        } else {
          setCount(targetValue);
          countRef.current = targetValue;
        }
      };
      animationFrameRef.current = window.requestAnimationFrame(step);
    };

    if (hasAnimated.current) {
      animateTo(numericValue);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          animateTo(numericValue);
        }
      },
      { threshold: 0.1 }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => {
      if (elementRef.current) {
        observer.unobserve(elementRef.current);
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [numericValue, duration]);

  const formattedNumber = count.toLocaleString('en-US', {
    minimumFractionDigits: finalDecimals,
    maximumFractionDigits: finalDecimals,
  });

  return (
    <span ref={elementRef}>
      {finalPrefix}{formattedNumber}{finalSuffix}
    </span>
  );
}

export default AnimatedCounter;
