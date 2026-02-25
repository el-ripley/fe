/**
 * Format a date to show relative time (e.g., "2 minutes ago", "1 hour ago")
 * @param date - The date to format
 * @returns Formatted time string
 */
/**
 * Format a date to show relative time (e.g., "2 minutes ago", "1 hour ago")
 * @param date - The date to format
 * @returns Formatted time string
 */
export function formatTime(date: Date): string {
  const now = new Date();
  const dateTime = date.getTime();
  const nowTime = now.getTime();
  
  // Check if date is invalid
  if (isNaN(dateTime) || !isFinite(dateTime)) {
    return "Unknown";
  }
  
  const diffInSeconds = Math.floor((nowTime - dateTime) / 1000);

  // Handle future timestamp (e.g. from backend) - show "Just now" as fallback
  if (diffInSeconds < 0) {
    return "Just now";
  }

  // Show "Just now" for messages under 60 seconds
  if (diffInSeconds < 60) return "Just now";
  
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
  if (diffInMinutes < 1440)
    return `${Math.floor(diffInMinutes / 60)} hours ago`;
  return `${Math.floor(diffInMinutes / 1440)} days ago`;
}
