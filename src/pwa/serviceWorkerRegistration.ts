/**
 * NADIGUARD AI — Service Worker Registration
 * 
 * Enables local-first offline caching for clinical tablets & workstations.
 */

export function registerServiceWorker() {
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => {
          console.log('[NadiGuard PWA] Service worker registered successfully:', reg.scope);
        })
        .catch((err) => {
          console.warn('[NadiGuard PWA] Service worker registration failed:', err);
        });
    });
  }
}

export function unregisterServiceWorker() {
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    navigator.serviceWorker.ready
      .then((reg) => reg.unregister())
      .catch((err) => console.error(err.message));
  }
}
