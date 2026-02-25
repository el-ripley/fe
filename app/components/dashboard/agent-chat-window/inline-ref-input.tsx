"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import type { FBRefTag } from "./add-context-menu";

interface InlineRefInputProps {
  value: string;
  onChange: (value: string) => void;
  onKeyDown?: (e: React.KeyboardEvent) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  onInsertRef: (ref: FBRefTag) => void;
}

/**
 * Input component that supports inline fb_ref tags
 * Uses contenteditable div to render refs as inline boxes
 */
export function InlineRefInput({
  value,
  onChange,
  onKeyDown,
  placeholder,
  disabled,
  className,
  onInsertRef,
}: InlineRefInputProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [isComposing, setIsComposing] = useState(false);
  const isInternalUpdateRef = useRef(false);
  const isComposingRef = useRef(false);

  // Parse value to extract refs and text
  const parseValue = useCallback((text: string) => {
    const refRegex = /<fb_ref type="([^"]+)" id="([^"]+)"\s*\/>/g;
    const parts: Array<{ type: 'text' | 'ref'; content: string; refType?: string; refId?: string }> = [];
    let lastIndex = 0;
    let match;

    while ((match = refRegex.exec(text)) !== null) {
      // Text before ref
      if (lastIndex < match.index) {
        parts.push({
          type: 'text',
          content: text.substring(lastIndex, match.index),
        });
      }
      // Ref
      parts.push({
        type: 'ref',
        content: '',
        refType: match[1],
        refId: match[2],
      });
      lastIndex = match.index + match[0].length;
    }
    // Remaining text
    if (lastIndex < text.length) {
      parts.push({
        type: 'text',
        content: text.substring(lastIndex),
      });
    }
    if (parts.length === 0) {
      parts.push({ type: 'text', content: text });
    }
    return parts;
  }, []);

  // Render value as HTML with refs as boxes
  const renderValue = useCallback((text: string) => {
    const parts = parseValue(text);
    return parts.map((part, idx) => {
      if (part.type === 'ref' && part.refType && part.refId) {
        const shortId = part.refId.length > 12 ? `${part.refId.substring(0, 12)}...` : part.refId;
        return `<span data-ref="${part.refType}:${part.refId}" class="inline-flex items-center px-2 py-0.5 mx-0.5 bg-gray-200 dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded font-semibold text-xs text-gray-700 dark:text-slate-200 cursor-pointer hover:bg-gray-300 dark:hover:bg-slate-600" contenteditable="false">${part.refType} ${shortId}</span>`;
      }
      return part.content.replace(/\n/g, '<br>');
    }).join('');
  }, [parseValue]);

  // Extract text from HTML (reverse of renderValue)
  const extractTextFromHTML = useCallback((html: string) => {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    
    // Replace ref boxes with tags
    const refSpans = tempDiv.querySelectorAll('[data-ref]');
    refSpans.forEach((span) => {
      const refData = span.getAttribute('data-ref');
      if (refData) {
        const [type, id] = refData.split(':');
        const tag = `<fb_ref type="${type}" id="${id}" />`;
        const textNode = document.createTextNode(tag);
        span.parentNode?.replaceChild(textNode, span);
      }
    });
    
    // Convert <br> back to \n
    const text = tempDiv.textContent || tempDiv.innerText || '';
    return text.replace(/\u00A0/g, ' '); // Replace non-breaking spaces
  }, []);

  // Update editor content when value changes externally
  useEffect(() => {
    if (editorRef.current && !isComposingRef.current) {
      // Skip update if this was triggered by internal input
      if (isInternalUpdateRef.current) {
        isInternalUpdateRef.current = false;
        return;
      }
      
      const currentHTML = editorRef.current.innerHTML;
      const expectedHTML = renderValue(value);
      
      // Normalize HTML for comparison (remove extra spaces, &nbsp;, etc.)
      const normalizeHTML = (html: string) => {
        return html
          .replace(/&nbsp;/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
      };
      
      const normalizedCurrent = normalizeHTML(currentHTML);
      const normalizedExpected = normalizeHTML(expectedHTML);
      
      if (normalizedCurrent !== normalizedExpected) {
        // Save cursor position
        const sel = window.getSelection();
        let cursorOffset = 0;
        if (sel && sel.rangeCount > 0) {
          const range = sel.getRangeAt(0);
          const preCaretRange = range.cloneRange();
          preCaretRange.selectNodeContents(editorRef.current);
          preCaretRange.setEnd(range.endContainer, range.endOffset);
          cursorOffset = preCaretRange.toString().length;
        }
        
        editorRef.current.innerHTML = expectedHTML;
        
        // Restore cursor position
        if (cursorOffset > 0 && sel) {
          const walker = document.createTreeWalker(
            editorRef.current,
            NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
            null
          );
          let currentOffset = 0;
          let node;
          while ((node = walker.nextNode())) {
            if (node.nodeType === Node.TEXT_NODE) {
              const textLength = node.textContent?.length || 0;
              if (currentOffset + textLength >= cursorOffset) {
                const range = document.createRange();
                const offset = Math.min(cursorOffset - currentOffset, textLength);
                range.setStart(node, offset);
                range.collapse(true);
                sel.removeAllRanges();
                sel.addRange(range);
                break;
              }
              currentOffset += textLength;
            } else if (node.nodeType === Node.ELEMENT_NODE && (node as Element).hasAttribute('data-ref')) {
              // Count ref boxes as single character for offset
              currentOffset += 1;
              if (currentOffset >= cursorOffset) {
                // Place cursor after the ref
                const range = document.createRange();
                range.setStartAfter(node);
                range.collapse(true);
                sel.removeAllRanges();
                sel.addRange(range);
                break;
              }
            }
          }
        }
      }
    }
  }, [value, renderValue]);

  // Helper to check if editor is empty and update placeholder
  const checkAndUpdatePlaceholder = useCallback(() => {
    if (!editorRef.current) return;
    const html = editorRef.current.innerHTML;
    const text = extractTextFromHTML(html);
    // If there are ref tags, don't show placeholder
    if (/<fb_ref[^>]*\/>/.test(text)) {
      setShowPlaceholder(false);
      return;
    }
    const textWithoutRefs = text.replace(/<fb_ref[^>]*\/>/g, '').trim();
    setShowPlaceholder(textWithoutRefs === '');
  }, [extractTextFromHTML]);

  const handleInput = useCallback(() => {
    if (!editorRef.current || isComposingRef.current) {
      // Even if composing, check placeholder based on current HTML
      checkAndUpdatePlaceholder();
      return;
    }
    
    const html = editorRef.current.innerHTML;
    const text = extractTextFromHTML(html);
    isInternalUpdateRef.current = true;
    onChange(text);
    // Update placeholder visibility immediately based on extracted text
    // If there are ref tags, don't show placeholder
    if (/<fb_ref[^>]*\/>/.test(text)) {
      setShowPlaceholder(false);
    } else {
      const textWithoutRefs = text.replace(/<fb_ref[^>]*\/>/g, '').trim();
      setShowPlaceholder(textWithoutRefs === '');
    }
  }, [onChange, extractTextFromHTML, checkAndUpdatePlaceholder]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !isComposingRef.current) {
      e.preventDefault();
      onKeyDown?.(e);
      return;
    }
    onKeyDown?.(e);
  }, [onKeyDown]);

  const handleCompositionStart = useCallback(() => {
    isComposingRef.current = true;
    setIsComposing(true);
  }, []);

  const handleCompositionEnd = useCallback(() => {
    // Set ref first (synchronous) before calling handleInput
    isComposingRef.current = false;
    setIsComposing(false);
    // Now handleInput can run because isComposingRef is false
    handleInput();
    // Also update placeholder immediately after composition ends
    checkAndUpdatePlaceholder();
  }, [handleInput, checkAndUpdatePlaceholder]);

  // Handle click on ref boxes to remove them
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.hasAttribute('data-ref')) {
        e.preventDefault();
        const refData = target.getAttribute('data-ref');
        if (refData) {
          const [type, id] = refData.split(':');
          // Remove this ref from value
          const refTag = `<fb_ref type="${type}" id="${id}" />`;
          const newValue = value.replace(refTag, '').trim();
          onChange(newValue);
        }
      }
    };

    editor.addEventListener('click', handleClick);
    return () => editor.removeEventListener('click', handleClick);
  }, [value, onChange]);

  // Check if value is empty (no text content and no ref tags)
  const isEmpty = useCallback(() => {
    if (!value || value.trim() === '') return true;
    // If there are any fb_ref tags, input is not empty
    if (/<fb_ref[^>]*\/>/.test(value)) return false;
    // Otherwise check if text content is empty
    const textWithoutRefs = value.replace(/<fb_ref[^>]*\/>/g, '').trim();
    return textWithoutRefs === '';
  }, [value]);

  const [showPlaceholder, setShowPlaceholder] = useState(true);

  // Update placeholder visibility when value changes
  useEffect(() => {
    setShowPlaceholder(isEmpty());
  }, [value, isEmpty]);

  return (
    <div className="relative">
      <div
        ref={editorRef}
        contentEditable={!disabled}
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onCompositionStart={handleCompositionStart}
        onCompositionEnd={handleCompositionEnd}
        onFocus={() => {
          // If there are ref tags, don't show placeholder
          if (/<fb_ref[^>]*\/>/.test(value)) {
            setShowPlaceholder(false);
          } else {
            const textWithoutRefs = value.replace(/<fb_ref[^>]*\/>/g, '').trim();
            setShowPlaceholder(textWithoutRefs === '');
          }
        }}
        onBlur={() => {
          // If there are ref tags, don't show placeholder
          if (/<fb_ref[^>]*\/>/.test(value)) {
            setShowPlaceholder(false);
          } else {
            const textWithoutRefs = value.replace(/<fb_ref[^>]*\/>/g, '').trim();
            setShowPlaceholder(textWithoutRefs === '');
          }
        }}
        className={`${className} min-h-[44px] max-h-[120px] overflow-y-auto py-3`}
        style={{
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
        suppressContentEditableWarning
      />
      {showPlaceholder && placeholder && (
        <div className="absolute left-0 top-3 pointer-events-none text-gray-500 dark:text-slate-400 text-sm leading-normal">
          {placeholder}
        </div>
      )}
    </div>
  );
}

