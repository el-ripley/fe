"use client";

import React from "react";

interface PostbackEntryPoint {
  source?: string;
  type?: string;
  ad_id?: string | null;
  ad_link?: string | null;
  ref?: string | null;
  referer_uri?: string | null;
}

interface PostbackTemplateData {
  type?: string;
  payload?: string;
  title?: string;
  entry_point?: PostbackEntryPoint;
}

interface PostbackInfoProps {
  templateData: Record<string, unknown> | null;
}

export function PostbackInfo({ templateData }: PostbackInfoProps) {
  if (!templateData) return null;

  const postbackData = templateData as PostbackTemplateData;
  
  // Only show if it's a postback and has entry_point
  if (postbackData.type !== "postback" || !postbackData.entry_point) {
    return null;
  }

  const entryPoint = postbackData.entry_point;
  const source = entryPoint.source;
  const adId = entryPoint.ad_id;
  const ref = entryPoint.ref;

  // Only show if source exists (ADS, SHORTLINK, etc.)
  if (!source) return null;

  return (
    <div className="mt-2 pt-2 border-t border-slate-700/50">
      <div className="flex items-start space-x-2">
        <div className="flex-shrink-0 mt-0.5">
          <svg
            className="w-4 h-4 text-blue-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-slate-400">
            {source === "ADS" && (
              <>
                <span className="font-medium text-blue-400">Replied from ad</span>
                {adId && (
                  <span className="text-slate-500 ml-1">(Ad ID: {adId})</span>
                )}
                {ref && (
                  <span className="text-slate-500 ml-1">• Ref: {ref}</span>
                )}
              </>
            )}
            {source === "SHORTLINK" && (
              <>
                <span className="font-medium text-blue-400">Replied from shortlink</span>
                {ref && (
                  <span className="text-slate-500 ml-1">• Ref: {ref}</span>
                )}
              </>
            )}
            {source === "REFERRAL" && (
              <>
                <span className="font-medium text-blue-400">Replied from referral</span>
                {ref && (
                  <span className="text-slate-500 ml-1">• Ref: {ref}</span>
                )}
              </>
            )}
            {!["ADS", "SHORTLINK", "REFERRAL"].includes(source) && (
              <>
                <span className="font-medium text-blue-400">Replied from {source}</span>
                {ref && (
                  <span className="text-slate-500 ml-1">• Ref: {ref}</span>
                )}
              </>
            )}
          </p>
          {postbackData.title && (
            <p className="text-xs text-slate-500 mt-0.5">
              Button: {postbackData.title}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

