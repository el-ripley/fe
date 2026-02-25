/**
 * Utility functions for handling RTK Query errors
 */

export interface RTKQueryError {
  status?: number | string;
  data?: Record<string, unknown>;
  message?: string;
  /** RTK Query serialized error: e.g. "TypeError: Failed to fetch" */
  error?: string;
}

/**
 * Get user-friendly error message from RTK Query error
 * @param error - RTK Query error object
 * @param defaultMessage - Default message to show if no specific error found
 * @returns User-friendly error message
 */
export function getErrorMessage(
  error: unknown,
  defaultMessage: string = "An error occurred. Please try again."
): string {
  if (!error || typeof error !== 'object') {
    return defaultMessage;
  }

  const rtkError = error as RTKQueryError;

  // RTK Query serializes errors: status can be "FETCH_ERROR" | "PARSING_ERROR" | "CUSTOM_ERROR"
  if (rtkError.status === 'FETCH_ERROR' || rtkError.error === 'TypeError: Failed to fetch') {
    return ErrorMessages.networkError;
  }
  if (rtkError.status === 'PARSING_ERROR') {
    return 'Invalid response from server. Please try again.';
  }

  // Check for message at top level first (highest priority)
  if (rtkError.message && typeof rtkError.message === 'string') {
    return rtkError.message;
  }
  if (rtkError.error && typeof rtkError.error === 'string') {
    return rtkError.error;
  }

  // Check for server error message in data
  if (rtkError.data) {
    // Handle case where data is already a string
    if (typeof rtkError.data === 'string') {
      return rtkError.data;
    }
    
    // Handle case where data is an object
    if (typeof rtkError.data === 'object' && rtkError.data !== null) {
      const errorData = rtkError.data as Record<string, unknown>;
      
      // Check for nested error.message (error.data.error.message)
      if (errorData.error && typeof errorData.error === 'object' && errorData.error !== null) {
        const nestedError = errorData.error as Record<string, unknown>;
        if (typeof nestedError.message === 'string') {
          return nestedError.message;
        }
      }
      
      // Check for message at data level (error.data.message)
      if (typeof errorData.message === 'string') {
        return errorData.message;
      }
      
      // Fallback to detail field
      if (errorData.detail && typeof errorData.detail === 'string') {
        return errorData.detail;
      }
      
      if (typeof errorData.error === 'string') {
        return errorData.error;
      }
    }
  }

  // Check for status-based messages (numeric HTTP status)
  if (typeof rtkError.status === 'number') {
    return getStatusMessage(rtkError.status);
  }

  return defaultMessage;
}

/**
 * Get status-based error message
 * @param status - HTTP status code
 * @returns User-friendly error message based on status
 */
export function getStatusMessage(status: number): string {
  switch (status) {
    case 400:
      return "Bad request. Please check your input.";
    case 401:
      return "Session expired. Please log in again.";
    case 403:
      return "You don't have permission to perform this action.";
    case 404:
      return "Resource not found.";
    case 409:
      return "Conflict. The resource already exists.";
    case 422:
      return "Invalid data. Please check your input.";
    case 429:
      return "Too many requests. Please try again later.";
    case 500:
      return "Internal server error. Please try again later.";
    case 502:
      return "Bad gateway. Please try again later.";
    case 503:
      return "Service unavailable. Please try again later.";
    case 504:
      return "Gateway timeout. Please try again later.";
    default:
      if (status >= 500) {
        return "Server error. Please try again later.";
      } else if (status >= 400) {
        return `Error ${status}: Request failed.`;
      } else {
        return `Unexpected error ${status}.`;
      }
  }
}

/**
 * Check if error is a network error (no status code)
 * @param error - RTK Query error object
 * @returns True if it's a network error
 */
export function isNetworkError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }

  const rtkError = error as RTKQueryError;
  return !rtkError.status && !rtkError.data;
}

/**
 * Get error message for specific actions
 */
export const ErrorMessages = {
  sendMessage: "Failed to send message. Please try again.",
  loadConversations: "Failed to load conversations. Please try again.",
  loadMessages: "Failed to load messages. Please try again.",
  markAsRead: "Failed to mark as read. Please try again.",
  replyToComment: "Failed to reply to comment. Please try again.",
  interactWithComment: "Failed to interact with comment. Please try again.",
  sendDirectMessage: "Failed to send direct message. Please try again.",
  uploadFile: "Failed to upload file. Please try again.",
  deleteFile: "Failed to delete file. Please try again.",
  // New error messages for comment actions
  hideComment: "Failed to hide comment. Please try again.",
  unhideComment: "Failed to unhide comment. Please try again.",
  deleteComment: "Failed to delete comment. Please try again.",
  updateFileMetadata: "Failed to update file metadata. Please try again.",
  markAsUnread: "Failed to mark as unread. Please try again.",
  // Generic messages
  networkError: "Network error. Please check your connection.",
  unknownError: "An unexpected error occurred. Please try again.",
} as const;

/**
 * Get error message for specific action with fallback
 * @param error - RTK Query error object
 * @param action - Action that failed
 * @returns User-friendly error message
 */
export function getActionErrorMessage(
  error: unknown,
  action: keyof typeof ErrorMessages
): string {
  return getErrorMessage(error, ErrorMessages[action]);
}

/**
 * Handle error with toast notification
 * @param error - Error object
 * @param action - Action that failed
 * @param toast - Toast function from react-hot-toast
 */
export function handleErrorWithToast(
  error: unknown,
  action: keyof typeof ErrorMessages,
  toast: {
    error: (message: string) => void;
  }
): void {
  const message = getActionErrorMessage(error, action);
  toast.error(message);
}

/**
 * Handle error with custom toast notification
 * @param error - Error object
 * @param action - Action that failed
 */
export function handleErrorWithCustomToast(
  error: unknown,
  action: keyof typeof ErrorMessages
): void {
  import('./toast').then(({ customToast }) => {
    const message = getActionErrorMessage(error, action);
    customToast.error(message);
  });
}

/**
 * Handle network error with toast
 * @param error - Error object
 * @param toast - Toast function from react-hot-toast
 */
export function handleNetworkErrorWithToast(
  error: unknown,
  toast: {
    error: (message: string) => void;
  }
): void {
  if (isNetworkError(error)) {
    toast.error(ErrorMessages.networkError);
  } else {
    toast.error(ErrorMessages.unknownError);
  }
}
