"use client";

import { useEffect, useRef, useState } from 'react';
import { toast as hotToast, Toast } from 'react-hot-toast';

interface CustomToastProps {
  t: Toast;
  message: string;
  type?: 'success' | 'error' | 'loading';
}

export function CustomToast({ t, message, type = 'success' }: CustomToastProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [startX, setStartX] = useState(0);
  const [isDismissing, setIsDismissing] = useState(false);
  const toastRef = useRef<HTMLDivElement>(null);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDismissing(true);
    // Immediate visual feedback
    setTimeout(() => {
      hotToast.dismiss(t.id);
    }, 50);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setStartX(e.clientX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    const deltaX = e.clientX - startX;
    setDragOffset(deltaX);
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    
    if (Math.abs(dragOffset) > 80) {
      // Swipe threshold reached, dismiss toast immediately
      setIsDismissing(true);
      setTimeout(() => {
        hotToast.dismiss(t.id);
      }, 50);
    } else {
      // Reset position with smooth animation
      setDragOffset(0);
    }
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    setStartX(e.touches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    const deltaX = e.touches[0].clientX - startX;
    setDragOffset(deltaX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    
    if (Math.abs(dragOffset) > 80) {
      // Swipe threshold reached, dismiss toast immediately
      setIsDismissing(true);
      setTimeout(() => {
        hotToast.dismiss(t.id);
      }, 50);
    } else {
      // Reset position with smooth animation
      setDragOffset(0);
    }
    setIsDragging(false);
  };

  // Auto dismiss after duration
  useEffect(() => {
    if (t.duration === Infinity || !t.duration) return;
    
    const timer = setTimeout(() => {
      hotToast.dismiss(t.id);
    }, t.duration);

    return () => clearTimeout(timer);
  }, [t.id, t.duration]);

  const getIcon = () => {
    switch (type) {
      case 'success':
        return (
          <div className="flex-shrink-0 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
        );
      case 'error':
        return (
          <div className="flex-shrink-0 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </div>
        );
      case 'loading':
        return (
          <div className="flex-shrink-0 w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
        );
      default:
        return null;
    }
  };

  return (
    <div
      ref={toastRef}
      className={`
        relative bg-gray-800 text-white px-4 py-3 rounded-lg shadow-lg cursor-pointer
        transition-all duration-200 ease-out select-none
        ${t.visible ? 'animate-in slide-in-from-right-full' : 'animate-out slide-out-to-right-full'}
        ${isDragging ? 'scale-95 shadow-xl' : 'scale-100'}
        ${isDismissing ? 'opacity-0 scale-95' : 'opacity-100'}
      `}
      style={{
        transform: `translateX(${dragOffset}px) ${isDismissing ? 'scale(0.95)' : ''}`,
        opacity: isDismissing ? 0 : Math.max(0.3, 1 - Math.abs(dragOffset) / 200),
        transition: isDragging ? 'none' : 'all 0.2s ease-out',
      }}
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="flex items-center space-x-3">
        {getIcon()}
        <span className="text-sm font-medium">{message}</span>
      </div>
      
      {/* Progress bar */}
      {t.duration !== Infinity && t.duration && (
        <div className="absolute bottom-0 left-0 h-1 bg-white/20 rounded-b-lg overflow-hidden">
          <div 
            className="h-full bg-white/40 transition-all duration-100 ease-linear"
            style={{
              width: `${Math.max(0, 100 - (t.duration - Date.now() + t.createdAt) / t.duration * 100)}%`
            }}
          />
        </div>
      )}
      
      {/* Swipe indicator */}
      {Math.abs(dragOffset) > 20 && !isDismissing && (
        <div className="absolute right-2 top-1/2 transform -translate-y-1/2 text-white/60 animate-pulse">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
          </svg>
        </div>
      )}
      
      {/* Dismiss hint */}
      {Math.abs(dragOffset) > 50 && !isDismissing && (
        <div className="absolute left-2 top-1/2 transform -translate-y-1/2 text-white/80 text-xs font-medium">
          {dragOffset > 0 ? '← Swipe to dismiss' : 'Swipe to dismiss →'}
        </div>
      )}
    </div>
  );
}
