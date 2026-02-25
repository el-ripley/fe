"use client";

import { useState, ReactNode } from "react";
import type { UnifiedItem } from "../../../../lib/store/selectors/unifiedFeed";

interface DropZoneProps {
  children: ReactNode;
  onDropItem: (item: UnifiedItem) => void;
  excludeIds?: string[];
  className?: string;
  activeClassName?: string;
}

export function DropZone({
  children,
  onDropItem,
  excludeIds = [],
  className,
  activeClassName,
}: DropZoneProps) {
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "move";
    setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDraggingOver(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);

    try {
      const itemData = e.dataTransfer.getData("application/json");
      if (itemData) {
        const item: UnifiedItem = JSON.parse(itemData);
        if (!excludeIds.includes(item.id)) {
          onDropItem(item);
        }
      }
    } catch (error) {
      console.error("Error parsing dropped item:", error);
    }
  };

  const baseClassName = className ?? "";
  const activeClass = isDraggingOver
    ? activeClassName ??
      "ring-2 ring-blue-500/40 ring-offset-2 ring-offset-slate-900"
    : "";
  const combinedClassName = `${baseClassName} ${activeClass}`.trim();

  return (
    <div
      className={combinedClassName}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {children}
    </div>
  );
}

