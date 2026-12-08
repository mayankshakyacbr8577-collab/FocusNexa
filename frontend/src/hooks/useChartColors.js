import { useEffect, useState } from 'react';

const CHART_VARS = [
  'chart-1',
  'chart-2',
  'chart-3',
  'chart-4',
  'chart-grid',
  'chart-text',
  'chart-success',
  'success',
  'warning',
  'error',
  'text-tertiary',
];

const readChartColors = () => {
  const cs = getComputedStyle(document.documentElement);
  const colors = {};
  for (const name of CHART_VARS) {
    colors[name] = cs.getPropertyValue(`--${name}`).trim();
  }
  return colors;
};

/* Resolves chart colors from CSS variables and re-reads them when the
   theme changes, so recharts re-renders with live theme colors */
export const useChartColors = () => {
  const [colors, setColors] = useState(readChartColors);

  useEffect(() => {
    const update = () => setColors(readChartColors());
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    mq.addEventListener('change', update);
    return () => {
      observer.disconnect();
      mq.removeEventListener('change', update);
    };
  }, []);

  return colors;
};
