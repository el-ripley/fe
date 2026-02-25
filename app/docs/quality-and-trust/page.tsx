import { DocHeader, Callout } from "../../components/docs";

export default function QualityAndTrustPage() {
  return (
    <>
      <DocHeader
        title="Quality & Trust"
        description="How you monitor AI quality, built-in safeguards, and trust through transparency."
      />
      <div className="space-y-10">
        <section id="monitoring" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            How you monitor quality
          </h2>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-2">Suggest Response History</h3>
          <p className="text-gray-700 leading-relaxed mb-4">
            Every AI suggestion is logged with full detail. In app: Avatar &gt; <strong>Suggest Response</strong> to view history.
          </p>
          <ul className="space-y-1 text-gray-700 mb-4 list-disc list-inside">
            <li>The suggestions generated (all variants)</li>
            <li>Which suggestion was selected (if any)</li>
            <li>User reaction (like/dislike)</li>
            <li>How the suggestion was triggered (manual, auto-suggest, webhook, auto-reply)</li>
            <li>The AI&apos;s internal reasoning — which playbooks were used, what memory was consulted, what decisions were made</li>
          </ul>
          <p className="text-gray-700 leading-relaxed mb-4">
            You can filter this history by page, conversation type, trigger type, and reaction. This makes it easy to find suggestions that were disliked and diagnose why, review auto-replies to ensure quality, identify patterns where the AI struggles, and measure improvement over time.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-2">Context Preview</h3>
          <p className="text-gray-700 leading-relaxed mb-4">
            Before the AI generates suggestions, you can preview exactly what it sees — the assembled context of Page Memory, User Memory, Playbooks, and conversation history. This is the AI&apos;s entire worldview for that conversation. If a suggestion is poor, you can check the context to see if the AI had the right information.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-2">Escalation Trends</h3>
          <p className="text-gray-700 leading-relaxed mb-4">
            Recurring escalations about the same topic signal a gap in your Memory or Playbooks. Addressing these proactively reduces future escalations and improves suggestion quality.
          </p>
        </section>

        <section id="safeguards" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Built-in safeguards
          </h2>
          <div className="overflow-x-auto mb-4">
            <table className="min-w-full border border-gray-200 rounded-lg">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left py-2 px-3 border-b border-gray-200 font-semibold text-gray-900">Safeguard</th>
                  <th className="text-left py-2 px-3 border-b border-gray-200 font-semibold text-gray-900">What it prevents</th>
                </tr>
              </thead>
              <tbody className="text-gray-700">
                <tr>
                  <td className="py-2 px-3 border-b border-gray-100"><strong>No fabrication rule</strong></td>
                  <td className="py-2 px-3 border-b border-gray-100">AI never makes up prices, availability, or policies. If uncertain, it escalates.</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 border-b border-gray-100"><strong>Language matching</strong></td>
                  <td className="py-2 px-3 border-b border-gray-100">AI always replies in the customer&apos;s language — no awkward language switches.</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 border-b border-gray-100"><strong>Consistency enforcement</strong></td>
                  <td className="py-2 px-3 border-b border-gray-100">AI maintains one persona/voice throughout a conversation — no personality shifts.</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 border-b border-gray-100"><strong>Deduplication</strong></td>
                  <td className="py-2 px-3 border-b border-gray-100">If a conversation hasn&apos;t changed since the last suggestion, the AI skips re-generation — no spam.</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 border-b border-gray-100"><strong>Conversation blocking</strong></td>
                  <td className="py-2 px-3 border-b border-gray-100">You can exclude specific conversations from AI suggestions entirely.</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 border-b border-gray-100"><strong>Plain text output</strong></td>
                  <td className="py-2 px-3 border-b border-gray-100">Suggestions are always clean plain text — no markdown artifacts in Facebook replies.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section id="transparency" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Trust through transparency
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            El Ripley is built on the principle that trust requires visibility. You can:
          </p>
          <ul className="space-y-2 text-gray-700 mb-4">
            <li><strong>See what the AI knows</strong> — every piece of Memory and every Playbook is readable and editable</li>
            <li><strong>See how the AI thinks</strong> — reasoning steps, tool calls, and decisions are logged</li>
            <li><strong>See what the AI did</strong> — full history of every suggestion, reaction, and auto-reply</li>
            <li><strong>Change what the AI does</strong> — update Memory or Playbooks and see the immediate effect</li>
            <li><strong>Stop what the AI does</strong> — disable auto-reply, block conversations, or delete knowledge at any time</li>
          </ul>
          <Callout variant="info" title="No black box">
            There are no hidden models, no background training on your data, no unexplained behavior changes. The AI&apos;s behavior is a direct function of the knowledge you give it and the settings you configure.
          </Callout>
        </section>
      </div>
    </>
  );
}
