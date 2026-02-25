"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, Brain } from "lucide-react";

interface Model {
  name: string;
  display_name?: string;
}

interface ModelPickerDropdownProps {
  selectedModel: string;
  models: Model[];
  onChange: (value: string) => void;
  isUpdating: boolean;
  mode?: "simple" | "full"; // simple = 3 options, full = 9 options
}

type ReasoningLevel = "low" | "medium" | "high" | "none";

/** Verbosity is fixed to low; user only selects thinking (reasoning) level. */
const DEFAULT_VERBOSITY: ReasoningLevel = "low";

interface SubOption {
  label: string;
  reasoning: ReasoningLevel;
  verbosity: ReasoningLevel;
}

const SIMPLE_SUB_OPTIONS: SubOption[] = [
  { label: "low", reasoning: "low", verbosity: DEFAULT_VERBOSITY },
  { label: "med", reasoning: "medium", verbosity: DEFAULT_VERBOSITY },
  { label: "high", reasoning: "high", verbosity: DEFAULT_VERBOSITY },
];

const FULL_SUB_OPTIONS: SubOption[] = [
  { label: "low", reasoning: "low", verbosity: DEFAULT_VERBOSITY },
  { label: "med", reasoning: "medium", verbosity: DEFAULT_VERBOSITY },
  { label: "high", reasoning: "high", verbosity: DEFAULT_VERBOSITY },
];

const GPT_5_2_EXTRA_OPTIONS: SubOption[] = [
  { label: "none", reasoning: "none", verbosity: DEFAULT_VERBOSITY },
];

export function ModelPickerDropdown({
  selectedModel,
  models,
  onChange,
  isUpdating,
  mode = "simple",
}: ModelPickerDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredModel, setHoveredModel] = useState<string | null>(null);
  const [subOptionsPosition, setSubOptionsPosition] = useState({ top: 0, left: 0, bottom: 0 });

  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const subOptionsRef = useRef<HTMLDivElement>(null);
  const hoverTimerRef = useRef<NodeJS.Timeout | null>(null);
  const modelOptionRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  // Parse selected model to get display text (only show thinking level; verbosity is fixed low)
  const getDisplayText = () => {
    if (!selectedModel) return "Default";

    const match = selectedModel.match(/^(.*?)\s*(?:reasoning:\s*(\w+),\s*verbosity:\s*(\w+))?$/);
    if (match) {
      const [, modelName, reasoning] = match;
      if (reasoning) {
        const levelLabel =
          reasoning === "medium" ? "med" : reasoning;
        return `${modelName.trim()} (${levelLabel})`;
      }
      return modelName.trim();
    }

    return selectedModel;
  };

  // Parse to get just the model name
  const getModelName = (fullValue: string): string => {
    const match = fullValue.match(/^(.*?)\s*(?:reasoning:|$)/);
    return match ? match[1].trim() : fullValue;
  };

  // Check if a model is selected
  const isModelSelected = (modelName: string): boolean => {
    return getModelName(selectedModel) === modelName;
  };

  // Handle direct click on model (default: med, verbosity low)
  const handleModelClick = (modelName: string) => {
    const value = `${modelName} reasoning: medium, verbosity: ${DEFAULT_VERBOSITY}`;
    onChange(value);
    setIsOpen(false);
    setHoveredModel(null);
  };

  // Handle sub-option click
  const handleSubOptionClick = (modelName: string, subOption: SubOption) => {
    const value = `${modelName} reasoning: ${subOption.reasoning}, verbosity: ${subOption.verbosity}`;
    onChange(value);
    setIsOpen(false);
    setHoveredModel(null);
  };

  // Handle model option hover
  const handleModelMouseEnter = (modelName: string) => {
    // Clear any existing timer
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }

    // Calculate position for sub-options (to the right of the model option)
    const optionElement = modelOptionRefs.current.get(modelName);
    if (optionElement) {
      const rect = optionElement.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      setSubOptionsPosition({
        top: rect.top,
        bottom: windowHeight - rect.bottom,
        left: rect.right + 4, // 4px gap
      });
    }

    setHoveredModel(modelName);
  };

  // Handle model option mouse leave
  const handleModelMouseLeave = () => {
    // Set a timer to close sub-options after delay
    hoverTimerRef.current = setTimeout(() => {
      setHoveredModel(null);
    }, 150); // 150ms grace period
  };

  // Handle sub-options mouse enter (keep open)
  const handleSubOptionsMouseEnter = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  // Handle sub-options mouse leave
  const handleSubOptionsMouseLeave = () => {
    setHoveredModel(null);
  };

  // Position dropdown relative to button (above the button)
  const [dropdownPosition, setDropdownPosition] = useState({ bottom: 0, left: 0 });

  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      setDropdownPosition({
        bottom: windowHeight - rect.top + 4, // Position above the button
        left: rect.left,
      });
    }
  }, [isOpen]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        subOptionsRef.current &&
        !subOptionsRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setHoveredModel(null);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [isOpen]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current);
      }
    };
  }, []);

  return (
    <div className="relative min-w-0 max-w-[56px] md:max-w-none shrink-0 md:shrink">
      {/* Trigger Button - mobile: max 56px to leave room for Send; desktop: full */}
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        disabled={isUpdating}
        title={getDisplayText()}
        className="h-8 md:h-9 w-full max-w-[56px] md:max-w-none bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-slate-300 rounded-lg hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500/50 pl-1 pr-4 md:pl-2.5 md:pr-8 text-[10px] md:text-xs min-w-0 md:min-w-[120px] flex items-center justify-between gap-0.5 overflow-hidden"
      >
        <span className="truncate min-w-0 text-left flex-1 flex items-center gap-1">
          {getDisplayText()}
          {selectedModel && selectedModel.includes("reasoning:") && (
            <span title="Thinking capabilities" className="flex-shrink-0">
              <Brain className="w-3 h-3 text-gray-400 dark:text-slate-300" strokeWidth={1.5} />
            </span>
          )}
        </span>
        <ChevronDown className="absolute right-1 md:right-2 top-1/2 -translate-y-1/2 w-3 h-3 md:w-4 md:h-4 text-gray-500 dark:text-slate-400 pointer-events-none flex-shrink-0" />
      </button>

      {/* Main Dropdown Menu */}
      {isOpen && (
        <div
          ref={dropdownRef}
          className="fixed bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-xl z-[100] py-1 max-h-[400px] overflow-y-auto"
          style={{
            bottom: `${dropdownPosition.bottom}px`,
            left: `${dropdownPosition.left}px`,
            minWidth: "180px",
          }}
        >
          {/* Model Options */}
          {models.length === 0 ? (
            <div className="px-3 py-2 text-sm text-gray-500 dark:text-slate-400">
              No models available
            </div>
          ) : (
            models.map((model) => (
              <div
                key={model.name}
                ref={(el) => {
                  if (el) {
                    modelOptionRefs.current.set(model.name, el);
                  } else {
                    modelOptionRefs.current.delete(model.name);
                  }
                }}
                onClick={() => handleModelClick(model.name)}
                onMouseEnter={() => handleModelMouseEnter(model.name)}
                onMouseLeave={handleModelMouseLeave}
                className={`px-3 py-2 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors cursor-pointer text-sm text-gray-600 dark:text-slate-300 flex items-center justify-between ${
                  isModelSelected(model.name) ? "bg-gray-200 dark:bg-slate-700/50" : ""
                }`}
              >
                <span className="flex items-center gap-1.5">
                  {model.display_name || model.name}
                  <span title="Thinking capabilities" className="flex-shrink-0">
                    <Brain className="w-3.5 h-3.5 text-gray-400 dark:text-slate-300" strokeWidth={1.5} />
                  </span>
                </span>
                {isModelSelected(model.name) && (
                  <Check className="w-4 h-4 text-blue-500" />
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Sub-options Popup */}
      {isOpen && hoveredModel && (() => {
        const subOptions = mode === "simple" ? SIMPLE_SUB_OPTIONS : FULL_SUB_OPTIONS;
        const extraOptions = mode === "full" && hoveredModel === "gpt-5.2" ? GPT_5_2_EXTRA_OPTIONS : [];
        const allOptions = [...subOptions, ...extraOptions];

        return (
          <div
            ref={subOptionsRef}
            className="fixed bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg shadow-xl z-[101] py-1"
            style={{
              bottom: `${subOptionsPosition.bottom}px`,
              left: `${subOptionsPosition.left}px`,
              minWidth: "140px",
              maxHeight: "400px",
              overflowY: "auto",
            }}
            onMouseEnter={handleSubOptionsMouseEnter}
            onMouseLeave={handleSubOptionsMouseLeave}
          >
            {allOptions.map((option) => (
              <div
                key={option.label}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSubOptionClick(hoveredModel, option);
                }}
                className={`px-3 py-2 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors cursor-pointer text-sm ${
                  option.label === "med"
                    ? "text-gray-700 dark:text-slate-200 font-medium"
                    : "text-gray-600 dark:text-slate-300"
                }`}
              >
                {option.label}
                {option.label === "med" && (
                  <span className="ml-2 text-xs text-gray-400 dark:text-slate-500">(default)</span>
                )}
              </div>
            ))}
          </div>
        );
      })()}
    </div>
  );
}
