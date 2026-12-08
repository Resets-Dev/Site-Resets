export type AnalyticsEventName =
  | 'whatsapp_click'
  | 'quote_start'
  | 'quote_step'
  | 'quote_submit'
  | 'project_view'
  | 'project_demo_open'
  | 'service_interact';

export interface AnalyticsPayload {
  [key: string]: string | number | boolean | undefined;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const ga4MeasurementId = import.meta.env.VITE_GA4_ID?.trim() || '';
const gscVerificationToken = import.meta.env.VITE_GSC_VERIFICATION?.trim() || '';

let gaInitialized = false;

export function getGscVerificationToken(): string {
  return gscVerificationToken;
}

export function initAnalytics(): void {
  if (typeof window === 'undefined' || gaInitialized || !ga4MeasurementId) return;
  gaInitialized = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4MeasurementId)}`;
  document.head.appendChild(script);

  window.gtag('js', new Date());
  window.gtag('config', ga4MeasurementId, {
    anonymize_ip: true,
    send_page_view: true,
  });
}

export function trackPageView(path: string, title?: string): void {
  if (typeof window === 'undefined' || !ga4MeasurementId || !window.gtag) return;
  window.gtag('event', 'page_view', {
    page_path: path,
    page_title: title ?? document.title,
  });
}

export function trackEvent(
  eventName: AnalyticsEventName,
  payload: AnalyticsPayload = {},
): void {
  if (typeof window === 'undefined') return;
  if (window.gtag && ga4MeasurementId) {
    window.gtag('event', eventName, payload);
  }
  window.dispatchEvent(
    new CustomEvent('resets:analytics', {
      detail: { eventName, payload, timestamp: Date.now() },
    }),
  );
}
