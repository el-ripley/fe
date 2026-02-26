"use client";
import Image from "next/image";
import { User, LogOut, Menu, X } from "lucide-react";
import { ThemeToggle } from "../ui/theme-toggle";
import { useSelector, useDispatch } from 'react-redux';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { customToast } from '../../../lib/utils/toast';
import { RootState } from '../../../lib/store/store';
import { useLogoutMutation } from '../../../lib/store/api/authApiSlice';
import { logout as logoutAction } from '../../../lib/store/slice/authSlice';
import { loginWithFacebook } from '../../../lib/auth';
import { trackLead } from '../../../lib/facebook-pixel';

export default function Header() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const [logoutMutation, { isLoading: isLogoutLoading }] = useLogoutMutation();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const handleLogin = () => {
    trackLead();
    loginWithFacebook();
  };

  const handleLogout = async () => {
    try {
      await logoutMutation().unwrap();
      dispatch(logoutAction());
      customToast.success('Logout successfully!');
      setShowUserMenu(false);
      router.push('/');
    } catch (error) {
      console.error('Logout error:', error);
      customToast.error('Logout error');
    }
  };

  const handleDashboard = () => {
    router.push('/dashboard');
    setShowUserMenu(false);
  };

  return (
    <header className="fixed top-0 w-full bg-white/90 dark:bg-gray-900/90 backdrop-blur-md z-50 border-b border-gray-100 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-3 md:py-4">
          {/* Logo - Responsive sizing */}
          <div className="flex items-center space-x-2">
            <div className="relative w-6 h-6 md:w-8 md:h-8 flex-shrink-0">
              <Image
                src="/logo/logo.png"
                alt="El Ripley Logo"
                fill
                className="object-contain"
                priority
              />
            </div>
            <span className="text-lg md:text-xl font-bold text-gray-900 dark:text-white">El Ripley</span>
          </div>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-6" aria-label="Main navigation">
            <a href="/docs" className="text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Docs</a>
            <a href="/white-paper" className="text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">White Paper</a>
            <a href="/about" className="text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">About</a>
            <a href="#contact" className="text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Contact</a>
          </nav>

          {/* Desktop Auth Section */}
          <div className="hidden md:flex items-center space-x-2">
            <ThemeToggle />
            <span className="w-px h-5 bg-gray-200 dark:bg-gray-600" aria-hidden />
            {isAuthenticated && user ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all"
                >
                  <User className="h-4 w-4" />
                  <span>
                    {user.facebook_user?.name || 'User'}
                  </span>
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 border border-gray-200 dark:border-gray-700">
                    <button
                      onClick={handleDashboard}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      Dashboard
                    </button>
                    <button
                      onClick={handleLogout}
                      disabled={isLogoutLoading}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50"
                    >
                      <div className="flex items-center space-x-2">
                        <LogOut className="h-4 w-4" />
                        <span>{isLogoutLoading ? 'Logging out...' : 'Logout'}</span>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button 
                onClick={handleLogin}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all"
              >
                Try free
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center space-x-2">
            {isAuthenticated && user ? (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center space-x-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-3 py-1.5 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all text-sm"
                >
                  <User className="h-3 w-3" />
                  <span className="text-xs">
                    {user.facebook_user?.name?.split(' ')[0] || 'User'}
                  </span>
                </button>
                <button
                  onClick={() => setShowMobileMenu(!showMobileMenu)}
                  className="p-2 text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  {showMobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
                <ThemeToggle />
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <ThemeToggle />
                <button 
                  onClick={handleLogin}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-3 py-1.5 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all text-sm"
                >
                  Try free
                </button>
                <button
                  onClick={() => setShowMobileMenu(!showMobileMenu)}
                  className="p-2 text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  {showMobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        {showMobileMenu && (
          <div className="md:hidden border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
            <nav className="px-4 py-4 space-y-3">
              <a 
                href="/docs" 
                className="block text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors py-2"
                onClick={() => setShowMobileMenu(false)}
              >
                Docs
              </a>
              <a 
                href="/white-paper" 
                className="block text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors py-2"
                onClick={() => setShowMobileMenu(false)}
              >
                White Paper
              </a>
              <a
                href="/about"
                className="block text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors py-2"
                onClick={() => setShowMobileMenu(false)}
              >
                About
              </a>
              <a 
                href="#contact" 
                className="block text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors py-2"
                onClick={() => setShowMobileMenu(false)}
              >
                Contact
              </a>
            </nav>
          </div>
        )}
      </div>

      {/* Backdrop for user menu */}
      {showUserMenu && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setShowUserMenu(false)}
        />
      )}

      {/* Backdrop for mobile menu */}
      {showMobileMenu && (
        <div 
          className="fixed inset-0 z-40 bg-black/20 md:hidden" 
          onClick={() => setShowMobileMenu(false)}
        />
      )}
    </header>
  );
}
