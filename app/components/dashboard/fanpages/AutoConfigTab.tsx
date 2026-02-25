"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ModelPickerDropdown } from "@/app/components/dashboard/conversation-view/model-picker-dropdown";
import {
  useGetPageAdminConfigQuery,
  useUpdatePageAdminConfigMutation,
  useGetModelsQuery,
} from "@/lib/store/api";
import { customToast } from "@/lib/utils/toast";
import { getErrorMessage } from "@/lib/utils/errorHandler";
import { FacebookPageInfo } from "@/types";

export function AutoConfigTab({ page }: { page: FacebookPageInfo }) {
  const pageId = page.page_id;

  const { data: configData, isLoading: isLoadingConfig } =
    useGetPageAdminConfigQuery(pageId, { skip: !pageId });

  const [updateConfig, { isLoading: isUpdating }] =
    useUpdatePageAdminConfigMutation();

  const { data: modelsData } = useGetModelsQuery();
  const filteredModels = useMemo(() => {
    if (!modelsData?.models) return [];
    const supported = ["gpt-5-mini", "gpt-5-nano", "gpt-5", "gpt-5.2"];
    return modelsData.models.filter((m) => supported.includes(m.name));
  }, [modelsData?.models]);

  const [autoWebhookSuggest, setAutoWebhookSuggest] = useState(false);
  const [autoWebhookGraphApi, setAutoWebhookGraphApi] = useState(false);
  const [webhookDelaySeconds, setWebhookDelaySeconds] = useState(0);
  const [settingsModelString, setSettingsModelString] = useState<string>("");

  useEffect(() => {
    if (configData) {
      setAutoWebhookSuggest(configData.auto_webhook_suggest);
      setAutoWebhookGraphApi(configData.auto_webhook_graph_api);
      setWebhookDelaySeconds(
        typeof configData.webhook_delay_seconds === "number"
          ? configData.webhook_delay_seconds
          : 0
      );
      const s = configData.settings as
        | { model?: string; reasoning?: string; verbosity?: string }
        | undefined;
      const model = s?.model || "gpt-5-mini";
      const reasoning = s?.reasoning || "medium";
      const verbosity = s?.verbosity || "low";
      setSettingsModelString(
        `${model} reasoning: ${reasoning}, verbosity: ${verbosity}`
      );
    } else if (pageId) {
      setAutoWebhookSuggest(false);
      setAutoWebhookGraphApi(false);
      setWebhookDelaySeconds(0);
      setSettingsModelString("gpt-5-mini reasoning: medium, verbosity: low");
    }
  }, [configData, pageId]);

  const parseSettingsFromModelString = useCallback(
    (value: string): { model: string; reasoning: string; verbosity: string } => {
      if (!value || value.trim() === "") {
        return { model: "gpt-5-mini", reasoning: "medium", verbosity: "low" };
      }
      const match = value.match(
        /^(.*?)\s*(?:reasoning:\s*(\w+),\s*verbosity:\s*(\w+))?$/
      );
      if (match) {
        const [, modelName, r, v] = match;
        return {
          model: (modelName ?? "gpt-5-mini").trim(),
          reasoning: r ?? "medium",
          verbosity: v ?? "low",
        };
      }
      return { model: value.trim(), reasoning: "medium", verbosity: "low" };
    },
    []
  );

  const handleSave = async () => {
    if (!pageId) return;
    const settings = parseSettingsFromModelString(settingsModelString);
    try {
      await updateConfig({
        page_admin_id: pageId,
        payload: {
          settings: {
            model: settings.model,
            reasoning: settings.reasoning,
            verbosity: settings.verbosity,
          },
          auto_webhook_suggest: autoWebhookSuggest,
          auto_webhook_graph_api: autoWebhookGraphApi,
          webhook_delay_seconds: webhookDelaySeconds,
        },
      }).unwrap();
      customToast.success("Configuration saved.");
    } catch (err) {
      customToast.error(
        getErrorMessage(err, "Failed to save configuration. Please try again.")
      );
    }
  };

  if (!pageId) return null;

  if (isLoadingConfig) {
    return (
      <div className="rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/40 p-6">
        <div className="h-32 rounded-lg bg-gray-100 dark:bg-slate-800/60 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/40 p-6 space-y-5">
      <p className="text-sm text-gray-500 dark:text-slate-400">
        Configure automatic suggest response when receiving webhook from Facebook for this page.
      </p>

      {/* Model settings */}
      <div className="rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/40 p-4 space-y-3">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-200">
          Model settings (suggest response for this page)
        </h3>
        <p className="text-xs text-gray-500 dark:text-slate-400">
          Select model and thinking level (low, med, high). Verbosity is fixed to low.
        </p>
        <div className="flex items-center gap-3 flex-wrap">
          <label className="text-sm text-gray-500 dark:text-slate-400">Model:</label>
          <ModelPickerDropdown
            selectedModel={settingsModelString}
            models={filteredModels}
            onChange={setSettingsModelString}
            isUpdating={false}
            mode="full"
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <label className="text-sm text-gray-600 dark:text-slate-300">
          Auto webhook suggest (suggest only, admin must be online)
        </label>
        <input
          type="checkbox"
          checked={autoWebhookSuggest}
          onChange={(e) => setAutoWebhookSuggest(e.target.checked)}
          className="rounded border-gray-300 dark:border-slate-600 bg-gray-100 dark:bg-slate-800 text-blue-500 focus:ring-blue-500"
        />
      </div>
      <div className="flex items-center justify-between">
        <label className="text-sm text-gray-600 dark:text-slate-300">
          Auto webhook Graph API (suggest and send reply via Graph API)
        </label>
        <input
          type="checkbox"
          checked={autoWebhookGraphApi}
          onChange={(e) => setAutoWebhookGraphApi(e.target.checked)}
          className="rounded border-gray-300 dark:border-slate-600 bg-gray-100 dark:bg-slate-800 text-blue-500 focus:ring-blue-500"
        />
      </div>

      <div className="flex items-center justify-between gap-4">
        <label className="text-sm text-gray-600 dark:text-slate-300 flex-1">
          Webhook delay (seconds) — debounce before triggering (0 = immediate)
        </label>
        <input
          type="number"
          min={0}
          value={webhookDelaySeconds}
          onChange={(e) =>
            setWebhookDelaySeconds(Math.max(0, parseInt(e.target.value, 10) || 0))
          }
          className="w-24 rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 px-3 py-2 text-sm text-gray-700 dark:text-slate-200 focus:border-blue-500 focus:outline-none"
        />
      </div>

      <button
        onClick={handleSave}
        disabled={isUpdating}
        className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isUpdating ? "Saving..." : "Save configuration"}
      </button>
    </div>
  );
}
