"use client";

import React, { useState } from "react";
import Image from "next/image";
import { renderTextWithFBRefs } from "./fb-ref-renderer";

interface ParsedContent {
  textParts: string[];
  images: string[];
}

interface ContentItem {
  type?: string;
  text?: string;
  image_url?: string;
}

// Detect system reminder wrapper blocks that should not be shown to end users
const isSystemReminderText = (text: string | undefined): boolean => {
  if (!text) return false;
  return text.includes("<system-reminder>") && text.includes("</system-reminder>");
};

function processContentItems(items: unknown[], result: ParsedContent): void {
  items.forEach((item: unknown) => {
    if (!item || typeof item !== "object") return;
    const contentItem = item as ContentItem;
    const t = contentItem.type;
    if ((t === "input_text" || t === "text") && contentItem.text) {
      // Skip system-reminder helper blocks that the system injects for context
      if (isSystemReminderText(contentItem.text)) {
        return;
      }
      result.textParts.push(contentItem.text);
    } else if (
      (t === "input_image" || t === "image") &&
      contentItem.image_url
    ) {
      result.images.push(contentItem.image_url);
    }
  });
}

/**
 * Parse message content that could be:
 * 1. Plain string
 * 2. JSON string that's an array
 * 3. Array of {type: "input_text"|"text", text: "..."} or {type: "input_image"|"image", image_url: "..."}
 * 4. Object {text?: string, items?: [...]} (BE format)
 */
export function parseMessageContent(content: unknown): ParsedContent {
  const result: ParsedContent = {
    textParts: [],
    images: [],
  };

  // Case 1: Plain string
  if (typeof content === "string") {
    try {
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed)) {
        return parseMessageContent(parsed);
      }
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parseMessageContent(parsed);
      }
    } catch {
      // For non-JSON strings, skip if it's just a system-reminder block
      if (isSystemReminderText(content)) {
        return result;
      }
      result.textParts.push(content);
      return result;
    }
    // If JSON.parse succeeded but we didn't early-return above, fall back to treating as plain text
    if (!isSystemReminderText(content)) {
      result.textParts.push(content);
    }
    return result;
  }

  // Case 2: Array of content items
  if (Array.isArray(content)) {
    processContentItems(content, result);
    return result;
  }

  // Case 3: Object {text?: string, items?: [...]}
  if (content && typeof content === "object" && !Array.isArray(content)) {
    const obj = content as Record<string, unknown>;
    if (typeof obj.text === "string" && obj.text.trim()) {
      result.textParts.push(obj.text.trim());
    }
    if (Array.isArray(obj.items)) {
      processContentItems(obj.items, result);
    }
    if (result.textParts.length > 0 || result.images.length > 0) {
      return result;
    }
  }

  // Fallback: convert to string
  result.textParts.push(String(content));
  return result;
}

/**
 * Image lightbox modal component
 */
function ImageLightbox({
  imageUrl,
  onClose,
}: {
  imageUrl: string;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <div className="relative max-h-[90vh] max-w-[90vw]">
        <button
          onClick={onClose}
          className="absolute -top-10 right-0 text-white hover:text-slate-300 transition-colors"
        >
          <svg
            className="w-8 h-8"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
        <Image
          src={imageUrl}
          alt="Full size image"
          width={1200}
          height={1200}
          className="max-h-[90vh] w-auto h-auto object-contain"
          unoptimized
          onClick={(e) => e.stopPropagation()}
        />
      </div>
    </div>
  );
}

/**
 * Render message content with text and thumbnail images
 * Images are small (64-80px) thumbnails with click-to-expand functionality
 * This must be a component (not a function) to use hooks
 */
export function RenderMessageContent({ content }: { content: unknown }): React.ReactElement {
  const { textParts, images } = parseMessageContent(content);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const hasText = textParts.length > 0 && textParts.some((t) => t.trim());
  const hasImages = images.length > 0;

  if (!hasText && !hasImages) {
    return <span className="text-gray-500 dark:text-slate-400 italic">(no content)</span>;
  }

  return (
    <>
      <div className="space-y-2">
        {/* Render images as thumbnails in a grid - moved above text */}
        {hasImages && (
          <div className="flex flex-wrap gap-1.5">
            {images.map((imageUrl, idx) => (
              <button
                key={`image-${idx}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxImage(imageUrl);
                }}
                className="relative group cursor-pointer rounded overflow-hidden border border-gray-300 dark:border-slate-700 hover:border-blue-500 transition-colors"
                type="button"
              >
                <Image
                  src={imageUrl}
                  alt={`Image ${idx + 1}`}
                  width={48}
                  height={48}
                  className="w-12 h-12 object-cover"
                  unoptimized
                />
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                  <svg
                    className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"
                    />
                  </svg>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Render text parts */}
        {hasText && (
          <div className="text-xs md:text-sm text-gray-900 dark:text-slate-100">
            {textParts.map((text, idx) => (
              <div key={`text-${idx}`} className="whitespace-pre-wrap">
                {renderTextWithFBRefs(text)}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox modal */}
      {lightboxImage && (
        <ImageLightbox
          imageUrl={lightboxImage}
          onClose={() => setLightboxImage(null)}
        />
      )}
    </>
  );
}

/**
 * Extract only text content from message for editing
 * Returns empty string if no text found
 */
export function extractTextFromContent(content: unknown): string {
  const { textParts } = parseMessageContent(content);
  return textParts.join(" ").trim();
}

/**
 * Extract image URLs from message content for edit/regenerate
 * Supports input_image/image items and {text, items} object format
 */
export function extractImagesFromContent(content: unknown): string[] {
  const { images } = parseMessageContent(content);
  return images;
}

/**
 * Helper function to render message content
 * Use this as a convenient wrapper
 */
export function renderMessageContent(content: unknown): React.ReactElement {
  return <RenderMessageContent content={content} />;
}

