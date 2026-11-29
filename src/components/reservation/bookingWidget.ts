const WIDGET_SRC = 'https://booking.sohis.pl/v4/assets/sohis_sri_webc_index.js';

// the booking widget is only needed on the reservation page, so it is loaded there instead of on every page
export const loadBookingWidget = () => {
  if (document.querySelector(`script[src="${WIDGET_SRC}"]`)) return;
  const script = document.createElement('script');
  script.type = 'module';
  script.crossOrigin = '';
  script.src = WIDGET_SRC;
  document.body.appendChild(script);
};

// downloads the widget in the background so the reservation page opens without waiting for it
export const preloadBookingWidget = () => {
  if (document.querySelector(`link[href="${WIDGET_SRC}"], script[src="${WIDGET_SRC}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'modulepreload';
  link.crossOrigin = '';
  link.href = WIDGET_SRC;
  document.head.appendChild(link);
};
