"use client";

import { useState, useRef, useEffect } from "react";
import { useSelector } from "react-redux";
import { unifiedFeedSelector, type UnifiedItem } from "../../../../lib/store/selectors/unifiedFeed";
import Image from "next/image";

interface AddSelectedDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
  onSelectItem: (item: UnifiedItem) => void;
  excludeIds?: string[]; // IDs to exclude (already selected items)
}

export function AddSelectedDropdown({
  isOpen,
  onClose,
  buttonRef,
  onSelectItem,
  excludeIds = [],
}: AddSelectedDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const unifiedItems = useSelector(unifiedFeedSelector);
  
  // Filter out already selected items
  const availableItems = unifiedItems.filter(
    (item) => !excludeIds.includes(item.id)
  );

  // Position dropdown relative to button
  const [position, setPosition] = useState({ top: 0, right: 0 });

  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setPosition({
        top: rect.bottom + 8,
        right: window.innerWidth - rect.right,
      });
    }
  }, [isOpen, buttonRef]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [isOpen, onClose, buttonRef]);

  const handleItemClick = (item: UnifiedItem) => {
    onSelectItem(item);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      ref={dropdownRef}
      className="fixed bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-xl z-[100] flex flex-col"
      style={{
        top: `${position.top}px`,
        right: `${position.right}px`,
        width: "400px",
        maxHeight: "600px",
      }}
    >
      {/* Items List */}
      <div className="flex-1 overflow-y-auto">
        {availableItems.length === 0 ? (
          <div className="p-4 text-center text-gray-500 dark:text-slate-400 text-sm">
            No available items
          </div>
        ) : (
          <div className="py-2">
            {availableItems.map((item) => (
              <div
                key={item.id}
                onClick={() => handleItemClick(item)}
                className="px-3 py-2 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-3 cursor-pointer group"
              >
                {/* Avatar */}
                <div className="flex-shrink-0">
                  {item.display.avatar ? (
                    <Image
                      src={item.display.avatar}
                      alt={item.display.title}
                      width={32}
                      height={32}
                      className="rounded-full"
                    />
                  ) : (
                    <div className="w-8 h-8 bg-gray-300 dark:bg-slate-600 rounded-full flex items-center justify-center">
                      <span className="text-gray-600 dark:text-slate-300 text-xs font-medium">
                        {item.display.title.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
                
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 dark:text-slate-100 truncate">
                    {item.display.title}
                  </div>
                  {item.display.subtitle && (
                    <div className="text-xs text-gray-500 dark:text-slate-400 truncate">
                      {item.display.subtitle}
                    </div>
                  )}
                  {item.display.preview && (
                    <div className="text-xs text-gray-400 dark:text-slate-500 truncate mt-0.5">
                      {item.display.preview}
                    </div>
                  )}
                </div>
                
                {/* Icon */}
                <div className="flex-shrink-0">
                  {item.display.icon === "envelope" ? (
                    <svg
                      className="w-4 h-4 text-gray-500 dark:text-slate-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="w-4 h-4 text-gray-500 dark:text-slate-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                      />
                    </svg>
                  )}
                </div>
                
                {/* Unread indicator */}
                {item.display.unread && (
                  <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

