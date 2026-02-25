import { DocHeader, Callout } from "../../components/docs";

export default function SuggestResponsePage() {
  return (
    <>
      <DocHeader
        title="AI Suggest Response"
        description="How the AI reads conversations and generates reply suggestions in your brand voice."
      />
      <div className="space-y-10">
        <section id="how-it-works" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            How it works
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            The AI Suggest Response is the core intelligence of El Ripley. When a new message or comment arrives (or when you manually request suggestions), it follows a structured process.
          </p>
          <ol className="list-decimal list-inside space-y-4 text-gray-700">
            <li>
              <strong>Context Assembly</strong> — The AI gathers everything it needs: Page Memory, User Memory, relevant Playbooks, escalation history, and conversation history.
            </li>
            <li>
              <strong>Reasoning</strong> — The AI analyzes intent and tone, checks available information, identifies gaps, and decides whether to suggest a reply, ask for more context, or escalate.
            </li>
            <li>
              <strong>Generation</strong> — It produces 1–3 reply suggestions (configurable), each with a slightly different approach. Every suggestion is ready to send as-is, in the customer&apos;s language, in plain text, and consistent with your brand.
            </li>
            <li>
              <strong>Review & Send</strong> — Suggestions appear in the conversation view. You select one, edit it, dismiss all and write your own, or react (like/dislike) to help the AI learn.
            </li>
          </ol>
        </section>

        <section id="context-assembly" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Context assembly
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Before generating suggestions, the AI assembles context from these sources:
          </p>
          <ul className="space-y-2 text-gray-700 mb-4">
            <li>
              <strong>Page Memory:</strong> Brand voice, product catalog, pricing, shipping and return policies, FAQs, and custom instructions. Always loaded — the AI&apos;s &quot;constitution&quot; for your page.
            </li>
            <li>
              <strong>User Memory:</strong> For Messenger conversations, notes about this customer — preferences, past issues, VIP status, order history. Builds over time as you interact.
            </li>
            <li>
              <strong>Playbooks:</strong> Situational guidance retrieved when relevant (e.g. returns playbook when the customer asks about returns). See <a href="/docs/ripley-and-memory" className="text-blue-600 hover:underline">Ripley, Memory &amp; Playbook</a>.
            </li>
            <li>
              <strong>Escalation History:</strong> If there&apos;s an ongoing escalation for this conversation, the AI reads your latest instructions.
            </li>
            <li>
              <strong>Conversation History:</strong> Recent messages or comments — what the customer said and what was already replied.
            </li>
          </ul>
        </section>

        <section id="triggering" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Triggering suggestions
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Suggestions can be generated in multiple ways:
          </p>
          <div className="overflow-x-auto mb-4">
            <table className="min-w-full border border-gray-200 rounded-lg">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left py-2 px-3 border-b border-gray-200 font-semibold text-gray-900">Trigger</th>
                  <th className="text-left py-2 px-3 border-b border-gray-200 font-semibold text-gray-900">How it works</th>
                  <th className="text-left py-2 px-3 border-b border-gray-200 font-semibold text-gray-900">Use case</th>
                </tr>
              </thead>
              <tbody className="text-gray-700">
                <tr>
                  <td className="py-2 px-3 border-b border-gray-100"><strong>Manual</strong></td>
                  <td className="py-2 px-3 border-b border-gray-100">Click the lightbulb icon in a conversation</td>
                  <td className="py-2 px-3 border-b border-gray-100">On-demand assistance</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 border-b border-gray-100"><strong>Auto-suggest</strong></td>
                  <td className="py-2 px-3 border-b border-gray-100">AI generates suggestions automatically when new messages arrive</td>
                  <td className="py-2 px-3 border-b border-gray-100">Passive assistance — suggestions ready when you look</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 border-b border-gray-100"><strong>Auto-reply</strong></td>
                  <td className="py-2 px-3 border-b border-gray-100">AI generates and sends the best suggestion automatically</td>
                  <td className="py-2 px-3 border-b border-gray-100">Full automation for routine conversations</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 border-b border-gray-100"><strong>Via Ripley</strong></td>
                  <td className="py-2 px-3 border-b border-gray-100">Ask the management agent to trigger suggestions for a specific conversation</td>
                  <td className="py-2 px-3 border-b border-gray-100">Testing and debugging</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-gray-700 leading-relaxed text-sm">
            Auto-suggest and auto-reply are configured per page in <a href="/docs/response-config" className="text-blue-600 hover:underline">Response config</a>.
          </p>
        </section>

        <section id="what-ai-never-does" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            What the AI never does
          </h2>
          <ul className="space-y-2 text-gray-700 mb-4">
            <li>
              <strong>Never fabricates information.</strong> If it doesn&apos;t know a price, availability, or policy, it says so or escalates — it does not make something up.
            </li>
            <li>
              <strong>Never breaks character.</strong> Once you set a brand voice, it maintains it consistently.
            </li>
            <li>
              <strong>Never overrides your decisions.</strong> If you&apos;ve already answered something in the conversation, the AI respects that and doesn&apos;t contradict you.
            </li>
            <li>
              <strong>Never stores customer data for training.</strong> Customer conversations are used only for generating suggestions in context.
            </li>
          </ul>
          <Callout variant="info" title="Language and output">
            The AI always replies in the customer&apos;s language and outputs plain text — no markdown or placeholders. If the conversation hasn&apos;t changed since the last suggestion, the AI skips re-generation to avoid spam.
          </Callout>
        </section>
      </div>
    </>
  );
}
