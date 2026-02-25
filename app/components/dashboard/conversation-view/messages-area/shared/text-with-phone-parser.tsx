"use client";

import React, { useState } from "react";

interface TextWithPhoneParserProps {
  text: string;
  onCopyText: (text: string) => void;
  onCopyPhone?: (phone: string) => void;
  className?: string;
}

export function TextWithPhoneParser({ 
  text, 
  onCopyText, 
  onCopyPhone,
  className = "" 
}: TextWithPhoneParserProps) {
  const [copySuccess, setCopySuccess] = useState<string | null>(null);
  const [isHoveringText, setIsHoveringText] = useState(false);
  const [isHoveringPhone, setIsHoveringPhone] = useState(false);

  // Phone number regex patterns - Vietnamese phone numbers
  // Supports: 0123456789, +84123456789, 0321234567, 0987654321, etc.
  const phoneRegex = /(\+?84|0)(3|5|7|8|9)[0-9]{8}|(\+?84|0)(2[0-9])[0-9]{8}|(\+?84|0)(1[0-9])[0-9]{8}/g;
  
  // Function to copy text to clipboard
  const copyToClipboard = async (text: string, type: 'text' | 'phone' = 'text') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopySuccess(type === 'phone' ? `phone-${text}` : 'text');
      setTimeout(() => setCopySuccess(null), 2000);
      
      if (type === 'phone' && onCopyPhone) {
        onCopyPhone(text);
      } else {
        onCopyText(text);
      }
    } catch (err) {
      console.error('Failed to copy text: ', err);
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        setCopySuccess(type === 'phone' ? `phone-${text}` : 'text');
        setTimeout(() => setCopySuccess(null), 2000);
        
        if (type === 'phone' && onCopyPhone) {
          onCopyPhone(text);
        } else {
          onCopyText(text);
        }
      } catch (fallbackErr) {
        console.error('Fallback copy failed: ', fallbackErr);
      }
      document.body.removeChild(textArea);
    }
  };

  // Parse text and create elements
  const parseText = () => {
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = phoneRegex.exec(text)) !== null) {
      // Add text before phone number
      if (match.index > lastIndex) {
        parts.push({
          type: 'text',
          content: text.slice(lastIndex, match.index),
          key: `text-${lastIndex}`
        });
      }

      // Add phone number
      parts.push({
        type: 'phone',
        content: match[0],
        key: `phone-${match.index}`
      });

      lastIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (lastIndex < text.length) {
      parts.push({
        type: 'text',
        content: text.slice(lastIndex),
        key: `text-${lastIndex}`
      });
    }

    return parts;
  };

  const parts = parseText();

  return (
    <div className={`${className}`}>
      {parts.map((part) => {
        if (part.type === 'phone') {
          return (
            <span
              key={part.key}
              className={`inline-block px-2 py-1 rounded-md text-sm font-medium cursor-pointer transition-colors select-none shadow-sm ${
                isHoveringText 
                  ? 'bg-blue-500 text-white' 
                  : isHoveringPhone
                  ? 'bg-blue-500 text-white'
                  : 'bg-blue-600 text-white hover:bg-blue-500'
              }`}
              onMouseEnter={() => {
                setIsHoveringPhone(true);
                setIsHoveringText(false);
              }}
              onMouseLeave={() => {
                setIsHoveringPhone(false);
              }}
              onClick={(e) => {
                e.stopPropagation();
                copyToClipboard(part.content, 'phone');
              }}
              title="Click to copy phone number"
            >
              {part.content}
            </span>
          );
        } else {
          return (
            <span
              key={part.key}
              className={`cursor-pointer transition-colors select-none ${
                isHoveringText && !isHoveringPhone ? 'text-blue-300' : 'hover:text-blue-300'
              }`}
              onMouseEnter={() => {
                setIsHoveringText(true);
                setIsHoveringPhone(false);
              }}
              onMouseLeave={() => {
                setIsHoveringText(false);
              }}
              onClick={() => copyToClipboard(text, 'text')}
              title="Click to copy message"
            >
              {part.content}
            </span>
          );
        }
      })}
      
      {/* Copy Success Feedback */}
      {copySuccess && (
        <div className="inline-flex items-center space-x-1 text-green-400 text-xs ml-2">
          <svg
            className="w-3 h-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
          <span>Copied!</span>
        </div>
      )}
    </div>
  );
}
