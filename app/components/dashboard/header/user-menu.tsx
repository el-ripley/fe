"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useEffect } from "react";
import { useSocket } from "../../../../lib/socketio/hooks";
import { useIsMobile } from "../../../../lib/hooks/useIsMobile";

interface UserMenuProps {
  user: {
    facebook_user?: {
      name?: string;
      email?: string;
      picture?: string;
    };
  };
  showDropdown: boolean;
  setShowDropdown: (show: boolean) => void;
  onLogout: () => void;
  isLogoutLoading: boolean;
}

export function UserMenu({
  user,
  showDropdown,
  setShowDropdown,
  onLogout,
  isLogoutLoading,
}: UserMenuProps) {
  const { isConnected, connectionError } = useSocket();
  const isMobile = useIsMobile();
  // Small delay on mouse leave to avoid flicker when moving to the menu (desktop only)
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    if (isMobile) return;
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setShowDropdown(true);
  };

  const handleMouseLeave = () => {
    if (isMobile) return;
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    closeTimeoutRef.current = setTimeout(() => {
      setShowDropdown(false);
      closeTimeoutRef.current = null;
    }, 200);
  };

  const handleAvatarClick = () => {
    if (isMobile) {
      setShowDropdown(!showDropdown);
    }
  };

  const containerRef = useRef<HTMLDivElement>(null);

  // On mobile: close dropdown when tapping outside
  useEffect(() => {
    if (!isMobile || !showDropdown) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [isMobile, showDropdown]);

  return (
    <div
      ref={containerRef}
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        type="button"
        onClick={handleAvatarClick}
        className="flex items-center hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg p-0.5 md:p-1 transition-colors"
      >
        <div className="relative">
          <Image
            src={
              user.facebook_user?.picture ||
              "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face"
            }
            alt="User Avatar"
            width={24}
            height={24}
            className="rounded-full w-6 h-6 md:w-7 md:h-7"
          />
          {/* Connection status dot */}
          <div
            className={`absolute bottom-0 left-0 w-2 h-2 md:w-2.5 md:h-2.5 rounded-full border-2 border-white dark:border-slate-900 -translate-x-1/2 translate-y-1/2 ${
              isConnected
                ? "bg-green-400"
                : connectionError
                ? "bg-red-400"
                : "bg-yellow-400"
            }`}
          />
        </div>
      </button>

      {showDropdown && (
        <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-xl py-1 z-[100]">
          <Link
            href="/dashboard/fanpages"
            onClick={() => setShowDropdown(false)}
            className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-100 transition-colors"
          >
            Fanpages
          </Link>
          <Link
            href="/dashboard/escalations"
            onClick={() => setShowDropdown(false)}
            className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-100 transition-colors"
          >
            Escalations
          </Link>
          <Link
            href="/dashboard/memory"
            onClick={() => setShowDropdown(false)}
            className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-100 transition-colors"
          >
            Memory
          </Link>
          <Link
            href="/dashboard/billing"
            onClick={() => setShowDropdown(false)}
            className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-100 transition-colors"
          >
            Billing
          </Link>
          <Link
            href="/dashboard/settings"
            onClick={() => setShowDropdown(false)}
            className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-100 transition-colors"
          >
            Agent settings
          </Link>
          <Link
            href="/dashboard/suggest-response-history"
            onClick={() => setShowDropdown(false)}
            className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-100 transition-colors"
          >
            Suggest Response
          </Link>
          <Link
            href="/dashboard/media"
            onClick={() => setShowDropdown(false)}
            className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-100 transition-colors"
          >
            Media
          </Link>
          <Link
            href="/docs"
            onClick={() => setShowDropdown(false)}
            className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-100 transition-colors"
          >
            Docs
          </Link>
          <div className="my-1 border-t border-gray-200 dark:border-slate-700" />
          <button
            onClick={onLogout}
            disabled={isLogoutLoading}
            className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-900 dark:hover:text-slate-100 transition-colors disabled:opacity-50"
          >
            {isLogoutLoading ? "Logging out..." : "Logout"}
          </button>
        </div>
      )}
    </div>
  );
}
