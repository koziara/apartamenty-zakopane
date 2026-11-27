// runs background work (prefetching) after the page has finished loading and the browser has nothing better to do
const whenIdle = (task: () => void) => {
  if (process.env.NODE_ENV === 'test') return;
  const run = () => {
    const idle = (window as Window & { requestIdleCallback?: (callback: () => void) => number }).requestIdleCallback;
    if (idle) idle(task); else setTimeout(task, 2000);
  };
  if (document.readyState === 'complete') run(); else window.addEventListener('load', run, { once: true });
};

export default whenIdle;
