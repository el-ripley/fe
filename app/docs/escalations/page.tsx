import Link from "next/link";
import { DocHeader, Callout } from "../../components/docs";

export default function EscalationsPage() {
  return (
    <>
      <DocHeader
        title="Escalations"
        description="In app: Avatar > Escalations. When the AI can't reply on its own, it asks for help — you respond, then close. The safety net that makes El Ripley trustworthy at scale."
      />
      <div className="space-y-10">
        <section id="what-is-escalation" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            What is an escalation
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            The escalation system is what makes El Ripley trustworthy at scale. Instead of guessing when uncertain, the AI asks for help. When the AI can&apos;t reply on its own (e.g. missing price, policy, or a special decision), it creates an <strong>escalation</strong> — a two-way thread: the AI asks for help, you (or Ripley) reply, then you can close it.
          </p>
        </section>

        <section id="how-escalation-works" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            How escalation works
          </h2>
          <ol className="list-decimal list-inside space-y-3 text-gray-700 mb-4">
            <li><strong>AI detects uncertainty.</strong> During suggestion generation, the AI realizes it lacks information, faces a policy conflict, or encounters a situation outside its playbooks.</li>
            <li><strong>AI creates an escalation.</strong> It writes a clear description of what it needs (e.g. &quot;Customer asking about bulk pricing for Widget Pro. No bulk pricing in Page Memory. Need approved discount tiers.&quot;) and assigns a priority level.</li>
            <li><strong>You receive a notification.</strong> Escalations appear in the Escalations page with full context: the conversation, the AI&apos;s question, and a link back to the thread.</li>
            <li><strong>You respond.</strong> You can reply directly in the escalation thread. Your response is delivered to the AI.</li>
            <li><strong>AI reads your response.</strong> On the next suggestion trigger for that conversation, the AI sees your answer and incorporates it into its reply.</li>
            <li><strong>Escalation closes.</strong> Once resolved — either by you or automatically when the conversation concludes — the escalation is closed and archived (the AI will no longer load this thread into hot context).</li>
          </ol>
        </section>

        <section id="priority-levels" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Escalation priorities
          </h2>
          <div className="overflow-x-auto mb-4">
            <table className="min-w-full border border-gray-200 rounded-lg">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left py-2 px-3 border-b border-gray-200 font-semibold text-gray-900">Priority</th>
                  <th className="text-left py-2 px-3 border-b border-gray-200 font-semibold text-gray-900">Meaning</th>
                  <th className="text-left py-2 px-3 border-b border-gray-200 font-semibold text-gray-900">Example</th>
                </tr>
              </thead>
              <tbody className="text-gray-700">
                <tr><td className="py-2 px-3 border-b border-gray-100"><strong>Low</strong></td><td className="py-2 px-3 border-b border-gray-100">Nice-to-know, no urgency</td><td className="py-2 px-3 border-b border-gray-100">Customer mentioned they&apos;re a returning buyer — should I apply loyalty discount?</td></tr>
                <tr><td className="py-2 px-3 border-b border-gray-100"><strong>Normal</strong></td><td className="py-2 px-3 border-b border-gray-100">Needs answer for good response</td><td className="py-2 px-3 border-b border-gray-100">Customer asking about product availability — not in my memory</td></tr>
                <tr><td className="py-2 px-3 border-b border-gray-100"><strong>High</strong></td><td className="py-2 px-3 border-b border-gray-100">Blocking customer experience</td><td className="py-2 px-3 border-b border-gray-100">Customer received wrong item, asking for resolution</td></tr>
                <tr><td className="py-2 px-3 border-b border-gray-100"><strong>Urgent</strong></td><td className="py-2 px-3 border-b border-gray-100">Immediate attention required</td><td className="py-2 px-3 border-b border-gray-100">Customer threatening public complaint, situation escalating</td></tr>
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-800">open</span>
            <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-800">closed</span>
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">urgent</span>
          </div>
        </section>

        <section id="filters" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Filters
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            <strong>Fan page</strong>, <strong>Type</strong>, <strong>Status</strong>, <strong>Priority</strong>, <strong>From date</strong>, <strong>To date</strong>. Use them to narrow the list (e.g. only open, or high/urgent).
          </p>
        </section>

        <section id="results-list" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Results list
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Each card shows: <strong>Subject</strong> (e.g. &quot;Order: Hunter III white...&quot;), <strong>Created</strong> (date/time), tags for <strong>Status</strong> (open / closed), <strong>Priority</strong> (low / normal / high / urgent), <strong>Type</strong> (messages / comments). There&apos;s a button/link to view <strong>messages</strong> (open the thread). You get a <strong>context preview</strong> — see the customer conversation and relevant post/ad without leaving the escalation view.
          </p>
        </section>

        <section id="view-and-reply" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            View thread and reply
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Open an escalation to see the full thread (back-and-forth between AI and you), then send a reply. When you&apos;re done, set <strong>Status</strong> to <strong>closed</strong> to archive it (the AI will no longer load this thread into hot context). You can also navigate to the original conversation from the escalation view.
          </p>
        </section>

        <section id="notifications" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Notifications
          </h2>
          <p className="text-gray-700 leading-relaxed">
            When a new escalation is created, when there&apos;s a new message in a thread, or when an escalation is closed, you may get an in-app notification (bell). Click the notification to jump to that escalation.
          </p>
        </section>

        <section id="why-it-matters" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Why this matters
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Traditional chatbots fail silently — they give wrong answers confidently, or they hit a dead end and leave the customer stuck. El Ripley&apos;s escalation system ensures that:
          </p>
          <ul className="space-y-2 text-gray-700 mb-4">
            <li><strong>No conversation is abandoned.</strong> If the AI can&apos;t help, it routes to you.</li>
            <li><strong>No information is fabricated.</strong> The AI doesn&apos;t guess — it asks.</li>
            <li><strong>Every escalation is a learning opportunity.</strong> After resolving an escalation, you can update <Link href="/docs/ripley-and-memory" className="text-blue-600 hover:underline">Memory</Link> or create a <Link href="/docs/ripley-and-memory#how-playbooks-work" className="text-blue-600 hover:underline">Playbook</Link> to prevent the same escalation in the future.</li>
          </ul>
          <Callout variant="success" title="Progressive autonomy">
            Over time, escalations decrease as your knowledge base grows. This is the mechanism by which the AI becomes progressively more autonomous — not through opaque model updates, but through explicit knowledge that you provide and control.
          </Callout>
        </section>
      </div>
    </>
  );
}
