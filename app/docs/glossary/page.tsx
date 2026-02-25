"use client";

import { useMemo, useState } from "react";
import { DocHeader } from "../../components/docs";
import { Search } from "lucide-react";

const GLOSSARY_ENTRIES: { term: string; explanation: string }[] = [
  {
    term: "Fanpage / Page ID",
    explanation: "The Facebook Page you manage; Page ID is the unique identifier for that Page.",
  },
  {
    term: "Response config",
    explanation:
      "AI reply settings for a Page: model, auto webhook suggest, auto webhook Graph API, delay.",
  },
  {
    term: "Inbox Sync / Comments Sync",
    explanation:
      "Sync message inbox / sync comments per post from Facebook into El Ripley.",
  },
  {
    term: "Suggest Response",
    explanation:
      "AI suggests a reply for a message or comment; you can send manually or automatically (webhook).",
  },
  {
    term: "Auto webhook suggest",
    explanation: "Automatically create a suggestion when a new message arrives from Facebook; admin must be online to send.",
  },
  {
    term: "Auto webhook Graph API",
    explanation: "Automatically suggest and send the reply to Facebook when a new message arrives.",
  },
  {
    term: "Page memory",
    explanation: "AI instructions per Page (tone, products, prices, policies).",
  },
  {
    term: "User memory (per customer)",
    explanation: "Notes per customer (messages only).",
  },
  {
    term: "My memory",
    explanation: "What Ripley remembers about you; view and deactivate on the Memory page.",
  },
  {
    term: "Playbook",
    explanation:
      "Guide the AI per situation (e.g. price complaints, returns) so replies are consistent and match your intent.",
  },
  {
    term: "Escalation",
    explanation:
      "When the AI \"asks for help\" — a two-way thread: AI asks, you reply, then you can close it.",
  },
  {
    term: "Block conversation",
    explanation:
      "Exclude a conversation from AI suggestions (spam, abuse, or manual handling).",
  },
  {
    term: "Credits",
    explanation: "Currency for using AI; add via Stripe or SePay.",
  },
  {
    term: "Progressive Automation",
    explanation:
      "The journey from manual replies to full automation in stages: Dashboard only → AI Assist → Auto-Suggest → Auto-Reply → Full Automation. Each stage is reversible.",
  },
  {
    term: "Context Assembly",
    explanation:
      "The step where the AI gathers everything it needs before generating suggestions: Page Memory, User Memory, Playbooks, escalation history, and conversation history.",
  },
  {
    term: "Learning Loop",
    explanation:
      "The cycle by which AI quality improves: customer message → AI reads context → generates suggestions → you review → you update Memory or Playbooks → next conversation benefits. Every improvement is explicit.",
  },
  {
    term: "Auto-Reply vs Auto-Suggest",
    explanation:
      "Auto-suggest: AI generates suggestions when new messages arrive; you must be online to view and send. Auto-reply: AI generates and sends the reply to Facebook automatically (no admin click required).",
  },
  {
    term: "Context Preview",
    explanation:
      "Before the AI generates suggestions, you can preview exactly what it sees — Page Memory, User Memory, Playbooks, and conversation history — to debug or verify context.",
  },
  {
    term: "Suggest Response History",
    explanation:
      "Log of every AI suggestion: variants generated, which was selected, user reaction, trigger type, and the AI's reasoning. View in Avatar > Suggest Response. Filter by page, type, trigger, reaction.",
  },
  {
    term: "Webhook Delay / Debounce",
    explanation:
      "Delay in seconds (0 = immediate) before triggering suggest response when a webhook arrives from Facebook. Used to debounce when the customer sends many messages in a row.",
  },
];

export default function GlossaryPage() {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return GLOSSARY_ENTRIES;
    return GLOSSARY_ENTRIES.filter(
      (e) =>
        e.term.toLowerCase().includes(q) || e.explanation.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <>
      <DocHeader
        title="Glossary"
        description="App and technical terms explained for end users."
      />
      <div className="space-y-6">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"
            aria-hidden
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search terms or explanations..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 bg-white text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            aria-label="Search glossary"
          />
        </div>

        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-left" role="table" aria-label="Glossary">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50/80">
                <th
                  scope="col"
                  className="px-4 py-3 text-sm font-semibold text-gray-900"
                >
                  Term (app / technical)
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-sm font-semibold text-gray-900"
                >
                  Explanation for end users
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={2} className="px-4 py-8 text-center text-gray-500">
                    No matching terms found.
                  </td>
                </tr>
              ) : (
                filtered.map((row, i) => (
                  <tr
                    key={row.term}
                    className={`border-b border-gray-100 hover:bg-blue-50/30 transition-colors ${
                      i % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                    }`}
                  >
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {row.term}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {row.explanation}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
