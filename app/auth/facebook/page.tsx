"use client";

import { useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDispatch } from "react-redux";
import { customToast } from "../../../lib/utils/toast";
import { useLazyGetCurrentUserQuery } from "../../../lib/store/api/authApiSlice";
import { setUser, setLoading, setError, setTokens } from "../../../lib/store/slice/authSlice";
import { trackCompleteRegistration } from "../../../lib/facebook-pixel";

function FacebookAuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useDispatch();
  const [getCurrentUser] = useLazyGetCurrentUserQuery();

  useEffect(() => {
    const handleAuthCallback = async () => {
      const success = searchParams.get("success");
      const error = searchParams.get("error");
      const accessToken = searchParams.get("access_token");
      const refreshToken = searchParams.get("refresh_token");

      // If there's an error in the URL params
      if (error) {
        let errorMessage = "Authentication failed";

        switch (error) {
          case "duplicate_request":
            errorMessage =
              "This authentication request has already been processed";
            break;
          default:
            errorMessage = "Facebook authentication failed";
        }

        dispatch(setError(errorMessage));
        customToast.error(errorMessage);
        router.push("/");
        return;
      }

      // If success is false
      if (success === "false") {
        const errorMessage = "Facebook authentication failed";
        dispatch(setError(errorMessage));
        customToast.error(errorMessage);
        router.push("/");
        return;
      }

      // If success is true and we have tokens
      if ((success === "true" || success === "True") && accessToken && refreshToken) {
        try {
          dispatch(setLoading(true));

          // Store the tokens in Redux and localStorage
          dispatch(setTokens({ accessToken, refreshToken }));

          // Call /users/me to get user information
          const result = await getCurrentUser().unwrap();

          // Convert the response to User format expected by auth slice
          const user = {
            id: result.user.id,
            name: result.facebook_user?.name || '',
            gender: '',
            locale: result.facebook_user?.locale || '',
            last_name: '',
            first_name: result.facebook_user?.name || '',
            profile_pic: result.facebook_user?.picture || '',
            created_at: result.user.created_at,
            updated_at: result.user.updated_at,
            roles: result.roles,
            facebook_user: result.facebook_user,
            subscriptions: result.subscriptions,
            page_admins: result.page_admins,
          };

          dispatch(setUser(user));
          dispatch(setLoading(false));
          trackCompleteRegistration();

          customToast.success("Sign-in successful!");

          // Redirect to dashboard
          router.push("/dashboard");
        } catch (error: unknown) {
          console.error("Failed to fetch user data:", error);
          dispatch(setLoading(false));
          dispatch(setError("Failed to fetch user data"));
          customToast.error("Could not fetch user data");
          router.push("/");
        }
      } else if (success === "true" || success === "True") {
        // Success but missing tokens
        const errorMessage = "Authentication succeeded but tokens are missing";
        dispatch(setError(errorMessage));
        customToast.error("Error: Could not get authentication token");
        router.push("/");
      } else {
        // No success param or invalid value
        router.push("/");
      }
    };

    handleAuthCallback();
  }, [searchParams, router, dispatch, getCurrentUser]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold text-gray-900">
          Processing login...
        </h2>
        <p className="text-gray-600 mt-2">Please wait for a moment</p>
      </div>
    </div>
  );
}

export default function FacebookAuthCallback() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900">
            Loading...
          </h2>
          <p className="text-gray-600 mt-2">Please wait for a moment</p>
        </div>
      </div>
    }>
      <FacebookAuthCallbackContent />
    </Suspense>
  );
}
