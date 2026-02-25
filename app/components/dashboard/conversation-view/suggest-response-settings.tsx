"use client";

import { useCallback, useEffect, useMemo, useState, Fragment } from "react";
import {
  useGetAgentSettingsQuery,
  useUpdateAgentSettingsMutation,
  useGetModelsQuery,
} from "@/lib/store/api";
import { customToast } from "@/lib/utils/toast";

interface SuggestResponseSettingsProps {
  fanPageId?: string;
}

export function SuggestResponseSettings({
  fanPageId,
}: SuggestResponseSettingsProps) {
  const { data: settings, isLoading: isLoadingSettings } =
    useGetAgentSettingsQuery();
  const [updateSettings, { isLoading: isUpdating }] =
    useUpdateAgentSettingsMutation();

  // Fetch allowed models
  const { data: allowedModelsData } = useGetModelsQuery();

  // Filter out gpt-5.1 (not supported) - only show: gpt-5-mini, gpt-5-nano, gpt-5, gpt-5.2
  const filteredModels = useMemo(() => {
    if (!allowedModelsData?.models) return [];
    const supportedModels = ["gpt-5-mini", "gpt-5-nano", "gpt-5", "gpt-5.2"];
    return allowedModelsData.models.filter((model) =>
      supportedModels.includes(model.name)
    );
  }, [allowedModelsData?.models]);

  const [selectedModel, setSelectedModel] = useState<string>("");
  const [allowAutoSuggest, setAllowAutoSuggest] = useState(false);
  const [numSuggestResponse, setNumSuggestResponse] = useState(1);

  // Initialize from settings
  useEffect(() => {
    if (settings) {
      setAllowAutoSuggest(settings.allow_auto_suggest);
      setNumSuggestResponse(settings.num_suggest_response);

      // Build model string
      const { model, reasoning, verbosity } = settings.settings;
      let modelString = model || "";
      if (reasoning || verbosity) {
        const parts: string[] = [];
        if (reasoning) parts.push(`reasoning: ${reasoning}`);
        if (verbosity) parts.push(`verbosity: ${verbosity}`);
        if (parts.length > 0) {
          modelString = `${model} ${parts.join(", ")}`;
        }
      }
      setSelectedModel(modelString);
    }
  }, [settings]);

  // Handle model change
  const handleModelChange = useCallback(
    async (newModel: string) => {
      setSelectedModel(newModel);

      // Parse model string
      let model = "";
      let reasoning: string | undefined = undefined;
      let verbosity: string | undefined = undefined;

      if (newModel === "") {
        model = "gpt-5-mini";
        reasoning = "medium";
        verbosity = "low";
      } else {
        // Parse format: "gpt-5-mini reasoning: medium, verbosity: low"
        const parts = newModel.split(" ");
        model = parts[0];
        const rest = parts.slice(1).join(" ");
        const reasoningMatch = rest.match(/reasoning:\s*(\w+)/);
        const verbosityMatch = rest.match(/verbosity:\s*(\w+)/);
        if (reasoningMatch) reasoning = reasoningMatch[1];
        if (verbosityMatch) verbosity = verbosityMatch[1];
      }

      try {
        await updateSettings({
          settings: {
            model,
            reasoning,
            verbosity,
          },
        }).unwrap();
        customToast.success("Model configuration updated.");
      } catch (error) {
        console.error("Failed to update settings", error);
        customToast.error("Failed to update model configuration.");
        // Revert on error
        if (settings) {
          const { model: m, reasoning: r, verbosity: v } = settings.settings;
          let modelString = m || "";
          if (r || v) {
            const parts: string[] = [];
            if (r) parts.push(`reasoning: ${r}`);
            if (v) parts.push(`verbosity: ${v}`);
            if (parts.length > 0) {
              modelString = `${m} ${parts.join(", ")}`;
            }
          }
          setSelectedModel(modelString);
        }
      }
    },
    [updateSettings, settings]
  );

  // Handle auto suggest toggle
  const handleAutoSuggestToggle = useCallback(async () => {
    const newValue = !allowAutoSuggest;
    setAllowAutoSuggest(newValue);

    try {
      // Include current settings to avoid partial update issues
      await updateSettings({
        settings: settings?.settings,
        allow_auto_suggest: newValue,
        num_suggest_response: settings?.num_suggest_response,
      }).unwrap();
      customToast.success(
        newValue
          ? "Auto suggest response enabled"
          : "Auto suggest response disabled"
      );
    } catch (error) {
      console.error("Failed to update auto suggest", error);
      customToast.error("Failed to update configuration.");
      setAllowAutoSuggest(!newValue); // Revert on error
    }
  }, [allowAutoSuggest, updateSettings, settings]);

  // Handle num suggest change
  const handleNumSuggestChange = useCallback(
    async (newValue: number) => {
      setNumSuggestResponse(newValue);

      try {
        // Include current settings to avoid partial update issues
        await updateSettings({
          settings: settings?.settings,
          allow_auto_suggest: settings?.allow_auto_suggest,
          num_suggest_response: newValue,
        }).unwrap();
        customToast.success(`Suggestion count updated: ${newValue}`);
      } catch (error) {
        console.error("Failed to update num suggest", error);
        customToast.error("Failed to update configuration.");
        setNumSuggestResponse(numSuggestResponse); // Revert on error
      }
    },
    [numSuggestResponse, updateSettings, settings]
  );

  if (isLoadingSettings) {
    return (
      <div className="px-3 py-2 border-b border-slate-800 bg-slate-900/30">
        <div className="text-xs text-slate-400">Loading configuration...</div>
      </div>
    );
  }

  return (
    <div className="px-3 py-2 space-y-2 border-b border-slate-800 bg-slate-900/30">
      {/* Model Selection - Single Row */}
      {filteredModels.length > 0 && (
        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-400 whitespace-nowrap">
            Model:
          </label>
          <select
            value={selectedModel}
            onChange={(e) => handleModelChange(e.target.value)}
            disabled={isUpdating}
            className="flex-1 rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 disabled:opacity-50"
          >
            <option value="">
              Default (gpt-5-mini med, verbosity low)
            </option>
            {filteredModels.map((model) => (
              <Fragment key={model.name}>
                <option
                  key={`${model.name}-low`}
                  value={`${model.name} reasoning: low, verbosity: low`}
                >
                  {model.name} low
                </option>
                <option
                  key={`${model.name}-med`}
                  value={`${model.name} reasoning: medium, verbosity: low`}
                >
                  {model.name} med
                </option>
                <option
                  key={`${model.name}-high`}
                  value={`${model.name} reasoning: high, verbosity: low`}
                >
                  {model.name} high
                </option>
                {model.name === "gpt-5.2" && (
                  <option
                    key={`${model.name}-none`}
                    value={`${model.name} reasoning: none, verbosity: low`}
                  >
                    {model.name} none
                  </option>
                )}
              </Fragment>
            ))}
          </select>
        </div>
      )}

      {/* Auto Suggest Toggle and Num Suggest */}
      <div className="flex items-center justify-between gap-4">
        {/* Auto Suggest Toggle */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-400 whitespace-nowrap">
            Auto suggest:
          </label>
          <button
            onClick={handleAutoSuggestToggle}
            disabled={isUpdating}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50 ${
              allowAutoSuggest ? "bg-blue-600" : "bg-slate-700"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                allowAutoSuggest ? "translate-x-5" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        {/* Num Suggest Response */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-400 whitespace-nowrap">
            Suggestion count:
          </label>
          <select
            value={numSuggestResponse}
            onChange={(e) => handleNumSuggestChange(Number(e.target.value))}
            disabled={isUpdating}
            className="rounded-lg border border-slate-700 bg-slate-800/50 px-2 py-1 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 disabled:opacity-50"
          >
            {[1, 2, 3].map((num) => (
              <option key={num} value={num}>
                {num}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

