type FbqFunction = (...args: unknown[]) => void;

declare global {
  interface Window {
    fbq?: FbqFunction;
  }
}

const IS_DEV = process.env.NODE_ENV === "development";

function getFbq(): FbqFunction | null {
  if (typeof window !== "undefined" && window.fbq) return window.fbq;
  return null;
}

export function trackEvent(
  eventName: string,
  params?: Record<string, unknown>
): void {
  const fbq = getFbq();
  if (fbq) {
    if (IS_DEV) console.log("[Meta Pixel] track:", eventName, params ?? "");
    fbq("track", eventName, params);
  } else if (IS_DEV) {
    console.warn("[Meta Pixel] fbq not loaded, skipped:", eventName);
  }
}

export function trackCustomEvent(
  eventName: string,
  params?: Record<string, unknown>
): void {
  const fbq = getFbq();
  if (fbq) {
    if (IS_DEV) console.log("[Meta Pixel] trackCustom:", eventName, params ?? "");
    fbq("trackCustom", eventName, params);
  } else if (IS_DEV) {
    console.warn("[Meta Pixel] fbq not loaded, skipped custom:", eventName);
  }
}

export const trackLead = (): void => trackEvent("Lead");
export const trackCompleteRegistration = (): void =>
  trackEvent("CompleteRegistration");
export const trackViewContent = (
  params?: Record<string, unknown>
): void => trackEvent("ViewContent", params);
export const trackInitiateCheckout = (value?: number): void =>
  trackEvent("InitiateCheckout", { value, currency: "USD" });
export const trackPurchase = (value?: number, currency = "USD"): void =>
  trackEvent("Purchase", value != null ? { value, currency } : undefined);
export const trackContact = (): void => trackEvent("Contact");
