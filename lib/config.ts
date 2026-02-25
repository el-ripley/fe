export const API_CONFIG = {
  BASE_URL:
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    "https://matrilineal-parentally-teodora.ngrok-free.app",
  FACEBOOK: {
    APP_ID: process.env.NEXT_PUBLIC_FACEBOOK_APP_ID || "468849442889648",
    VERSION: process.env.NEXT_PUBLIC_FACEBOOK_VERSION || "v23.0",
  },
  FRONTEND_URL:
    process.env.NEXT_PUBLIC_FRONTEND_REDIRECT_URL ||
    (typeof window !== "undefined" ? window.location.origin : ""),
};

export const getFacebookLoginUrl = () => {
  const redirectUri = `${API_CONFIG.BASE_URL}/facebook/auth/callback`;

  const scope = [
    "business_management", // already approved
    "pages_read_engagement", // already approved
    "pages_read_user_content", // already approved
    "pages_manage_engagement", // already approved
    "email", // default
    "pages_manage_metadata", // already approved
    "pages_show_list", // already approved
    "pages_messaging", // already approved
  ].join(",");

  // Build base URL
  let url = (
    `https://www.facebook.com/${API_CONFIG.FACEBOOK.VERSION}/dialog/oauth?` +
    `client_id=${API_CONFIG.FACEBOOK.APP_ID}&` +
    `redirect_uri=${encodeURIComponent(redirectUri)}&` +
    `scope=${encodeURIComponent(scope)}&` +
    `response_type=code`
  );

  const currentFrontendUrl = typeof window !== 'undefined'
    ? window.location.origin
    : (process.env.NEXT_PUBLIC_FRONTEND_REDIRECT_URL || null);
  if (currentFrontendUrl) {
    const stateValue = btoa(currentFrontendUrl);
    url += `&state=${encodeURIComponent(stateValue)}`;
  }

  return url;
};

console.log("API_CONFIG", API_CONFIG);
console.log("getFacebookLoginUrl", getFacebookLoginUrl());