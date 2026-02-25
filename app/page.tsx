"use client";

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../lib/store/store";
import {
  Header,
  Hero,
  Solution,
  Proof,
  Pricing,
  HowToStart,
  About,
  Footer,
} from "./components/landing";
import { DashboardContent } from "./dashboard/page";
import ProtectedRoute from "./components/ProtectedRoute";

export default function Home() {
  const { isAuthenticated, isHydrated } = useSelector((state: RootState) => state.auth);
  const [isClient, setIsClient] = useState(false);

  // Prevent hydration mismatch by only rendering conditional content after client mount
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Show loading state during SSR and initial hydration
  if (!isClient) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <Header />
        <Hero />
        <Solution />
        <Proof />
        <Pricing />
        <HowToStart />
        <About />
        <Footer />
      </div>
    );
  }

  // Wait for auth state hydration before checking authentication
  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 dark:border-blue-400 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-slate-100">Loading...</h2>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    console.log("✅ User is authenticated, showing dashboard directly");
    return (
      <ProtectedRoute requireAuth={true}>
        <DashboardContent />
      </ProtectedRoute>
    );
  }

  console.log("❌ User is not authenticated, showing landing page");
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <Header />
      <Hero />
      <Solution />
      <Proof />
      <Pricing />
      <HowToStart />
      <About />
      <Footer />
    </div>
  );
}
