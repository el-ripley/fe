import { DocHeader, Callout } from "../../components/docs";

export default function ProgressiveAutomationPage() {
  return (
    <>
      <DocHeader
        title="Progressive Automation"
        description="Move from manual replies to full automation at your own pace — El Ripley is designed for a journey, not a switch."
      />
      <div className="space-y-10">
        <section id="stages" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Automation stages
          </h2>
          <p className="text-gray-700 leading-relaxed mb-6">
            You don&apos;t go from manual to automated overnight. Instead, you move through stages at your own pace:
          </p>

          <div className="space-y-6">
            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50/50">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Stage 1 — Dashboard Only (Free)</h3>
              <p className="text-gray-700 mb-2">
                You use El Ripley as a unified inbox. All Facebook messages and comments in one place. You read and reply manually. No AI involved.
              </p>
              <p className="text-gray-600 text-sm">
                <strong>Value:</strong> Single workspace instead of juggling Facebook&apos;s native tools. Search, filter, and manage conversations across all your pages.
              </p>
            </div>

            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50/50">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Stage 2 — AI Assist (On-Demand)</h3>
              <p className="text-gray-700 mb-2">
                You enable AI suggestions but trigger them manually. When you open a conversation, you click the lightbulb icon and the AI generates suggestions. You review, edit if needed, and send.
              </p>
              <p className="text-gray-600 text-sm">
                <strong>Value:</strong> Faster replies. Consistent tone. No need to look up product details or policies — the AI has them ready. You still control every message.
              </p>
            </div>

            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50/50">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Stage 3 — Auto-Suggest (Passive)</h3>
              <p className="text-gray-700 mb-2">
                You enable auto-suggest. When new messages or comments arrive, the AI automatically generates suggestions in the background. When you open a conversation, suggestions are already waiting for you.
              </p>
              <p className="text-gray-600 text-sm">
                <strong>Value:</strong> Reduced effort. Instead of crafting replies, you&apos;re reviewing and selecting. Throughput increases dramatically.
              </p>
            </div>

            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50/50">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Stage 4 — Auto-Reply (Selective)</h3>
              <p className="text-gray-700 mb-2">
                For conversations where the AI consistently performs well — routine questions with clear answers — you enable auto-reply. The AI generates a suggestion and sends it automatically without waiting for your review.
              </p>
              <p className="text-gray-600 text-sm">
                <strong>Value:</strong> True automation for routine work. Your team focuses on complex, high-value conversations. Simple questions are handled instantly, 24/7.
              </p>
            </div>

            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50/50">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Stage 5 — Full Automation with Escalation Safety Net</h3>
              <p className="text-gray-700 mb-2">
                For mature setups with comprehensive Memory and Playbooks, the AI handles the majority of conversations autonomously. It auto-replies to what it knows, and escalates what it doesn&apos;t. You spend your time handling escalations, updating knowledge, and managing exceptions.
              </p>
              <p className="text-gray-600 text-sm">
                <strong>Value:</strong> Maximum efficiency. Customers get instant, accurate replies around the clock. Your team handles only the conversations that genuinely need human judgment.
              </p>
            </div>
          </div>
        </section>

        <section id="safety" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            What makes this journey safe
          </h2>
          <ul className="space-y-2 text-gray-700 mb-4">
            <li>
              <strong>Every stage is reversible.</strong> You can disable auto-reply at any time. You can turn off auto-suggest. You can go back to manual.
            </li>
            <li>
              <strong>Block specific conversations.</strong> Even with auto-reply enabled, you can block individual conversations from AI suggestions — spam accounts, sensitive situations, VIP customers you want to handle personally.
            </li>
            <li>
              <strong>Escalation as safety net.</strong> The AI will always escalate rather than guess. Even at Stage 5, you&apos;re never truly &quot;hands-off&quot; — you&apos;re just handling exceptions instead of every message.
            </li>
            <li>
              <strong>Full transparency.</strong> You can review the <a href="/docs/quality-and-trust#monitoring" className="text-blue-600 hover:underline">Suggest Response History</a> to see every suggestion the AI generated, which one was sent, and how it reasoned. If something went wrong, you can trace exactly why and fix the underlying knowledge.
            </li>
          </ul>
          <Callout variant="success" title="Tip">
            Configure auto-suggest and auto-reply per page in <a href="/docs/response-config" className="text-blue-600 hover:underline font-medium">Response config</a>. Start with manual or auto-suggest, then enable auto-reply only when you trust the AI for that page.
          </Callout>
        </section>
      </div>
    </>
  );
}
