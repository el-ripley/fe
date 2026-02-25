import { getFacebookLoginUrl } from "./config";

export const loginWithFacebook = () => {
  const loginUrl = getFacebookLoginUrl();
  // Redirect to Facebook OAuth
  window.location.href = loginUrl;
};
