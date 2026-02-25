"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { customToast } from "../../../../lib/utils/toast";
import { RootState } from "../../../../lib/store/store";
import { useLogoutMutation } from "../../../../lib/store/api/authApiSlice";
import { logout as logoutAction } from "../../../../lib/store/slice/authSlice";
import { UserMenu } from "./user-menu";
import { NotificationBell } from "./notification-bell";
import { ThemeToggle } from "../../ui/theme-toggle";

export function DashboardHeader() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const [logoutMutation, { isLoading: isLogoutLoading }] = useLogoutMutation();
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const handleLogout = async () => {
    try {
      await logoutMutation().unwrap();
      dispatch(logoutAction());
      customToast.success("Signed out successfully!");
      router.push("/");
    } catch (error) {
      console.error("Logout error:", error);
      customToast.error("Error signing out");
    }
  };

  if (!user) return null;

  return (
    <div className="sticky top-0 left-0 right-0 border-b border-gray-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/50 backdrop-blur supports-[backdrop-filter]:bg-white/95 dark:supports-[backdrop-filter]:bg-slate-900/50 z-50">
      <div className="flex items-center justify-between px-5 md:px-8 py-2 md:py-2.5">
        {/* Logo section - responsive sizing */}
        <Link href="/dashboard" className="flex items-center space-x-1.5 md:space-x-2 hover:opacity-80 transition-opacity">
          <div className="flex items-center space-x-1.5 md:space-x-2">
            <div className="relative w-5 h-5 md:w-6 md:h-6 flex-shrink-0">
              <Image
                src="/logo/logo.png"
                alt="El Ripley Logo"
                fill
                className="object-contain"
                priority
              />
            </div>
            <div>
              <h1 className="text-base md:text-lg font-semibold text-gray-900 dark:text-slate-100">
                El Ripley
              </h1>
            </div>
          </div>
        </Link>

        {/* Right section - responsive layout */}
        <div className="flex items-center space-x-2 md:space-x-4">
          <ThemeToggle />
          <NotificationBell />
          <UserMenu
            user={user}
            showDropdown={showUserDropdown}
            setShowDropdown={setShowUserDropdown}
            onLogout={handleLogout}
            isLogoutLoading={isLogoutLoading}
          />
        </div>
      </div>
    </div>
  );
}
