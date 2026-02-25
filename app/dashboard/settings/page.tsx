"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";

import ProtectedRoute from "../../components/ProtectedRoute";
import { DashboardHeader } from "../../components/dashboard/header/dashboard-header";
import {
  useGetModelsQuery,
  useGetConversationSettingsQuery,
  useUpdateUserConversationSettingsMutation,
} from "@/lib/store/api";
import { customToast } from "@/lib/utils/toast";
import { getErrorMessage } from "@/lib/utils/errorHandler";
import { AllowedModelPricing } from "@/types";

const formatPrice = (value: number) =>
  `$${value.toFixed(value >= 1 ? 2 : 4)}`;

const formatTimestamp = (value?: number | null) => {
  if (!value) {
    return "Never";
  }

  const date = new Date(value);
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};


function SettingsContent() {
  const { data: modelsData, isLoading: isModelsLoading } = useGetModelsQuery();
  const {
    data: conversationSettingsData,
    isLoading: isSettingsLoading,
    refetch: refetchSettings,
  } = useGetConversationSettingsQuery();

  const [updateConversationSettings, { isLoading: isUpdatingSettings }] =
    useUpdateUserConversationSettingsMutation();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-slate-100">
      <DashboardHeader />

      <main className="max-w-5xl mx-auto px-4 md:px-8 py-6 md:py-8 space-y-6 md:space-y-8">
        <div className="flex items-center gap-2 md:gap-3">
          <Link
            href="/dashboard"
            className="rounded-lg border border-gray-300 dark:border-gray-300 dark:border-slate-700 p-1.5 md:p-2 text-gray-700 dark:text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Back to dashboard"
          >
            ←
          </Link>
          <h1 className="text-xl md:text-2xl font-semibold text-gray-900 dark:text-white">
            Agent Settings
          </h1>
        </div>

        <section className="grid gap-6">
          <ConversationSettingsSection
            settings={conversationSettingsData}
            isLoading={isSettingsLoading}
            isUpdating={isUpdatingSettings}
            onUpdate={updateConversationSettings}
            allowedModels={modelsData?.models || []}
          />

          <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-100 dark:bg-slate-900/40 p-4 md:p-6">
            <div className="flex flex-col gap-2 mb-4">
              <p className="text-xs md:text-sm uppercase tracking-wide text-blue-400">
                OPENAI MODELS
              </p>
              <h2 className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white">
                Supported models
              </h2>
              <p className="text-sm text-gray-600 dark:text-slate-400">
                Prices are shown in USD per 1M tokens (reference from backend).
              </p>
            </div>

            {isModelsLoading ? (
              <div className="grid gap-3 md:grid-cols-2">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-24 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-100 dark:bg-slate-900/60 animate-pulse"
                  />
                ))}
              </div>
            ) : modelsData?.models?.length ? (
              <div className="grid gap-4 md:grid-cols-2">
                {modelsData.models.map((model) => (
                  <ModelCard key={model.name} model={model} />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-gray-300 dark:border-gray-300 dark:border-slate-700 p-6 text-center text-gray-600 dark:text-slate-400">
                <p>Failed to load model list. Please try again later.</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

interface ConversationSettingsSectionProps {
  settings?: {
    context_token_limit: number;
    context_buffer_percent: number;
    summarizer_model: string;
    vision_model: string;
  };
  isLoading: boolean;
  isUpdating: boolean;
  onUpdate: ReturnType<typeof useUpdateUserConversationSettingsMutation>[0];
  allowedModels: AllowedModelPricing[];
}

function ConversationSettingsSection({
  settings,
  isLoading,
  isUpdating,
  onUpdate,
  allowedModels,
}: ConversationSettingsSectionProps) {
  const [contextTokenLimit, setContextTokenLimit] = useState<string>("");
  const [contextBufferPercent, setContextBufferPercent] = useState<string>("");
  const [summarizerModel, setSummarizerModel] = useState<string>("");
  const [visionModel, setVisionModel] = useState<string>("");

  useEffect(() => {
    if (settings) {
      setContextTokenLimit(settings.context_token_limit.toString());
      setContextBufferPercent(settings.context_buffer_percent.toString());
      setSummarizerModel(settings.summarizer_model);
      setVisionModel(settings.vision_model);
    }
  }, [settings]);

  const hasChanges = useMemo(() => {
    if (!settings) return false;
    const limitChanged =
      contextTokenLimit !== settings.context_token_limit.toString();
    const percentChanged =
      contextBufferPercent !== settings.context_buffer_percent.toString();
    const summarizerChanged = summarizerModel !== settings.summarizer_model;
    const visionChanged = visionModel !== settings.vision_model;
    return limitChanged || percentChanged || summarizerChanged || visionChanged;
  }, [settings, contextTokenLimit, contextBufferPercent, summarizerModel, visionModel]);

  const handleSave = async () => {
    const toastId = customToast.loading("Updating settings...");
    try {
      const updateData: {
        context_token_limit?: number | null;
        context_buffer_percent?: number | null;
        summarizer_model?: string | null;
        vision_model?: string | null;
      } = {};

      // Only include context_token_limit if it actually changed
      if (contextTokenLimit) {
        const limit = parseInt(contextTokenLimit, 10);
        if (!isNaN(limit) && limit > 0) {
          const limitChanged = limit !== settings?.context_token_limit;
          if (limitChanged) {
            updateData.context_token_limit = limit;
          }
        }
      }

      // Only include context_buffer_percent if it actually changed
      if (contextBufferPercent) {
        const percent = parseInt(contextBufferPercent, 10);
        if (!isNaN(percent) && percent >= 0 && percent <= 100) {
          const percentChanged = percent !== settings?.context_buffer_percent;
          if (percentChanged) {
            updateData.context_buffer_percent = percent;
          }
        }
      }

      // WORKAROUND: Always send both model fields to prevent backend from auto-changing the other field
      // Backend has a bug where updating only one model field causes it to auto-change the other field
      // By always sending both, we ensure the unchanged field maintains its current value
      const summarizerChanged = summarizerModel !== settings?.summarizer_model;
      const visionChanged = visionModel !== settings?.vision_model;
      if (summarizerChanged || visionChanged) {
        updateData.summarizer_model = summarizerModel || null;
        updateData.vision_model = visionModel || null;
      }

      await onUpdate(updateData).unwrap();
      customToast.success("Settings updated successfully.");
    } catch (error) {
      customToast.error(
        getErrorMessage(error, "Failed to update settings. Please try again."),
      );
    } finally {
      customToast.dismiss(toastId);
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-100 dark:bg-slate-900/60 p-6">
        <div className="h-64 animate-pulse rounded-xl bg-gray-100 dark:bg-slate-800/60" />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200 dark:border-slate-800 bg-gray-100 dark:bg-slate-900/60 p-4 md:p-6 shadow-lg shadow-gray-200/50 dark:shadow-slate-900/30">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 flex-wrap mb-4 md:mb-6">
        <div className="min-w-0">
          <p className="text-xs md:text-sm uppercase tracking-wide text-blue-400">
            CONVERSATION SETTINGS
          </p>
          <h2 className="text-lg md:text-xl font-semibold text-gray-900 dark:text-white mt-1">
            Context management settings
          </h2>
          <p className="text-sm text-gray-600 dark:text-slate-400 mt-1">
            Configure token limits, buffer, and models for the conversation.
          </p>
        </div>
        {hasChanges && (
          <button
            onClick={handleSave}
            disabled={isUpdating}
            className="rounded-lg bg-blue-600 px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm font-medium text-gray-900 dark:text-white hover:bg-blue-500 transition-colors disabled:opacity-50 flex-shrink-0"
          >
            {isUpdating ? "Saving..." : "Save changes"}
          </button>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label className="block text-xs md:text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
            Context Token Limit
          </label>
          <input
            type="number"
            min="1"
            value={contextTokenLimit}
            onChange={(e) => {
              setContextTokenLimit(e.target.value);
            }}
            placeholder="Enter token limit"
            className="w-full rounded-lg border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-950/60 px-3 py-1.5 md:py-2 text-xs md:text-sm text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
          />
          <p className="mt-1 text-xs text-gray-600 dark:text-slate-500">
            Token limit for context (must be greater than 0)
          </p>
        </div>

        <div>
          <label className="block text-xs md:text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
            Context Buffer Percent
          </label>
          <input
            type="number"
            min="0"
            max="100"
            value={contextBufferPercent}
            onChange={(e) => {
              setContextBufferPercent(e.target.value);
            }}
            placeholder="Enter buffer percent"
            className="w-full rounded-lg border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-950/60 px-3 py-1.5 md:py-2 text-xs md:text-sm text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
          />
          <p className="mt-1 text-xs text-gray-600 dark:text-slate-500">
            Buffer percent (0-100)
          </p>
        </div>

        <div>
          <label className="block text-xs md:text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
            Summarizer Model
          </label>
          <select
            value={summarizerModel}
            onChange={(e) => {
              setSummarizerModel(e.target.value);
            }}
            className="w-full rounded-lg border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-950/60 px-3 py-1.5 md:py-2 text-xs md:text-sm text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none"
          >
            <option value="">Select model</option>
            {allowedModels.map((model) => (
              <option key={model.name} value={model.name}>
                {model.name}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-gray-600 dark:text-slate-500">
            Model used for summarization
          </p>
        </div>

        <div>
          <label className="block text-xs md:text-sm font-medium text-gray-700 dark:text-slate-200 mb-2">
            Vision Model
          </label>
          <select
            value={visionModel}
            onChange={(e) => {
              setVisionModel(e.target.value);
            }}
            className="w-full rounded-lg border border-gray-300 dark:border-slate-700 bg-gray-50 dark:bg-slate-950/60 px-3 py-1.5 md:py-2 text-xs md:text-sm text-gray-900 dark:text-white focus:border-blue-500 focus:outline-none"
          >
            <option value="">Select model</option>
            {allowedModels.map((model) => (
              <option key={model.name} value={model.name}>
                {model.name}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-gray-600 dark:text-slate-500">
            Model used for vision
          </p>
        </div>
      </div>
    </div>
  );
}

function ModelCard({ model }: { model: AllowedModelPricing }) {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950/50 p-3 md:p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm md:text-base font-semibold text-gray-900 dark:text-white truncate">{model.name}</p>
          <p className="text-xs uppercase tracking-wide text-gray-600 dark:text-slate-500">
            OpenAI
          </p>
        </div>
        <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-600 dark:text-blue-300">
          Context window:{" "}
          {model.context_window
            ? `${model.context_window.toLocaleString()} tokens`
            : "N/A"}
        </span>
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-lg bg-gray-50 dark:bg-slate-900/60 p-2">
          <dt className="text-gray-600 dark:text-slate-500 text-xs uppercase">Input</dt>
          <dd className="text-gray-900 dark:text-slate-100 font-medium">
            {formatPrice(model.input_cost)}
          </dd>
        </div>
        <div className="rounded-lg bg-gray-50 dark:bg-slate-900/60 p-2">
          <dt className="text-gray-600 dark:text-slate-500 text-xs uppercase">Output</dt>
          <dd className="text-gray-900 dark:text-slate-100 font-medium">
            {formatPrice(model.output_cost)}
          </dd>
        </div>
      </dl>
    </div>
  );
}


export default function SettingsPage() {
  return (
    <ProtectedRoute requireAuth={true}>
      <SettingsContent />
    </ProtectedRoute>
  );
}


