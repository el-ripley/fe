"use client";

import { useEffect } from "react";
import { MediaImage } from "./shared";

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  commentText?: string;
  commenterName?: string;
  commenterAvatar?: string | null;
  isLoading?: boolean;
}

export function DeleteConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  commentText,
  commenterName,
  commenterAvatar,
  isLoading = false,
}: DeleteConfirmationModalProps) {
  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      // Prevent body scroll
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 shadow-2xl max-w-md w-full max-h-[90vh] flex flex-col overflow-hidden mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:p-6 border-b border-gray-200 dark:border-slate-700 flex-shrink-0">
          <div className="flex items-center space-x-2 md:space-x-3 min-w-0">
            <div className="w-9 h-9 md:w-10 md:h-10 bg-red-600 rounded-full flex items-center justify-center flex-shrink-0">
              <svg
                className="w-4 h-4 md:w-5 md:h-5 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>
            <div className="min-w-0">
              <h3 className="text-base md:text-lg font-semibold text-gray-900 dark:text-slate-100">
                Delete Comment
              </h3>
              <p className="text-xs md:text-sm text-gray-500 dark:text-slate-400">
                This action cannot be undone
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-slate-200 transition-colors flex-shrink-0"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-4 md:p-6 overflow-y-auto min-h-0 flex-1">
          <p className="text-gray-700 dark:text-slate-200 mb-4">
            Are you sure you want to delete this comment?
          </p>
          
          {/* Comment preview */}
          {(commentText || commenterName) && (
            <div className="bg-gray-100 dark:bg-slate-700 rounded-lg p-4 mb-4">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-6 h-6 bg-gray-200 dark:bg-slate-600 rounded-full flex items-center justify-center overflow-hidden relative">
                  {commenterAvatar ? (
                    <MediaImage
                      src={commenterAvatar}
                      alt={commenterName || "User"}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <span className="text-xs text-gray-600 dark:text-slate-300">
                      {commenterName?.charAt(0).toUpperCase() || "A"}
                    </span>
                  )}
                </div>
                <span className="text-sm font-medium text-gray-700 dark:text-slate-300">
                  {commenterName || "Anonymous"}
                </span>
              </div>
              {commentText && (
                <p className="text-sm text-gray-800 dark:text-slate-200 line-clamp-3">
                  {commentText}
                </p>
              )}
            </div>
          )}
          
          <p className="text-sm text-gray-500 dark:text-slate-400">
            The comment will be permanently deleted and cannot be recovered.
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 sm:space-x-3 p-4 md:p-6 border-t border-gray-200 dark:border-slate-700 flex-shrink-0">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm font-medium text-gray-700 dark:text-slate-300 bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {isLoading && (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            )}
            <span>{isLoading ? "Deleting..." : "Delete Comment"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
