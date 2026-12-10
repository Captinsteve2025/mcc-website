// Legacy diagnostics. Google events are delivered through the GTM data layer.
export function trackEvent(eventName: string, data?: Record<string, unknown>) {
  console.log(`[Analytics] Event: ${eventName}`, data);
}
