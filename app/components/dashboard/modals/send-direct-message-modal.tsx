"use client";

import { useState } from "react";
import Image from "next/image";
import { useSendDirectMessageModal } from "./useSendDirectMessageModal";
import { getActionErrorMessage } from "@/lib/utils/errorHandler";

interface SendDirectMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  commenterInfo: {
    name: string;
    avatar: string | null;
    commentText: string;
    commentId: string;
  };
}

export function SendDirectMessageModal({
  isOpen,
  onClose,
  commenterInfo,
}: SendDirectMessageModalProps) {
  const { sendDirectMessage } = useSendDirectMessageModal();
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSend = async () => {
    if (!message.trim()) {
      setError("Please enter a message");
      return;
    }

    setSending(true);
    setError(null);

    try {
      await sendDirectMessage(commenterInfo.commentId, message.trim());
      setSuccess(true);
      setMessage("");
      
      // Close modal after short delay to show success
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1500);
    } catch (err) {
      console.error("Failed to send message:", err);
      const errorMessage = getActionErrorMessage(err, "sendDirectMessage");
      setError(errorMessage);
      setSending(false);
    }
  };

  const handleClose = () => {
    if (!sending) {
      setMessage("");
      setError(null);
      setSuccess(false);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-lg border border-gray-200 dark:border-slate-700">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-slate-800">
          <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100">
            Send Direct Message
          </h2>
          <button
            onClick={handleClose}
            disabled={sending}
            className="text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200 transition-colors disabled:opacity-50"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Commenter Info */}
          <div className="flex items-start space-x-3 p-4 bg-gray-100 dark:bg-slate-800/50 rounded-lg border border-slate-700">
            <div className="flex-shrink-0">
              {commenterInfo.avatar ? (
                <Image
                  src={commenterInfo.avatar}
                  alt={commenterInfo.name}
                  width={40}
                  height={40}
                  className="rounded-full"
                />
              ) : (
                <div className="w-10 h-10 bg-gray-300 dark:bg-slate-600 rounded-full flex items-center justify-center">
                  <span className="text-slate-300 text-sm font-medium">
                    {commenterInfo.name.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-200">
                {commenterInfo.name}
              </p>
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-1 line-clamp-2">
                {commenterInfo.commentText || "No comment text"}
              </p>
            </div>
          </div>

          {/* Message Input */}
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-slate-300 mb-2">
              Your Message
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message here..."
              rows={4}
              disabled={sending || success}
              className="w-full bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg px-4 py-3 text-sm text-gray-900 dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-500 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">
              This will send a direct message to {commenterInfo.name} on Facebook Messenger
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
              <p className="text-sm text-green-400">
                Message sent successfully! The conversation will be available in your messages.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-slate-800">
          <button
            onClick={handleClose}
            disabled={sending || success}
            className="px-6 py-2 bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-slate-300 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={handleSend}
            disabled={sending || success || !message.trim()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {sending ? (
              <>
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Sending...</span>
              </>
            ) : success ? (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Sent!</span>
              </>
            ) : (
              <span>Send Message</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

