import Link from "next/link";
import { DocHeader, Callout } from "../../components/docs";

export default function RipleyAndMemoryPage() {
  return (
    <>
      <DocHeader
        title="Ripley, Memory & Playbook"
        description="AI assistant, memory types (page, user, my memory), and playbooks for response scenarios. Teaching the AI your business."
      />
      <div className="space-y-10">
        <section id="ripley-assistant" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Ripley — AI assistant
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Ripley is the agent you talk to directly. While the AI Suggest Response handles customer conversations, Ripley handles <em>you</em> — helping you set up, manage, and optimize the entire system. Think of Ripley as your operations partner. You chat with Ripley in natural language in the right panel (&quot;Type a message for the agent...&quot;), choose a model (e.g. gpt-5-nano (low)), then send.
          </p>
        </section>

        <section id="ripley-capabilities" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            What Ripley can do
          </h2>
          <div className="space-y-4 text-gray-700">
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Data Exploration</h3>
              <p className="mb-2">Ripley queries your synced Facebook data and returns insights in real-time. You don&apos;t need to navigate menus or build reports — just ask.</p>
              <ul className="list-disc pl-6 space-y-1 text-gray-600 text-sm">
                <li>&quot;Show me the most commented posts this week&quot;</li>
                <li>&quot;What are the top questions customers ask on Messenger?&quot;</li>
                <li>&quot;How many unread messages do I have on Page X?&quot;</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Memory Management</h3>
              <p className="mb-2">Ripley updates the AI&apos;s knowledge base directly. Changes take effect immediately — the next suggestion will reflect the updated information.</p>
              <ul className="list-disc pl-6 space-y-1 text-gray-600 text-sm">
                <li>&quot;Update our return policy — we now accept returns within 30 days instead of 14&quot;</li>
                <li>&quot;Add our new product: Widget Pro, $49.99, ships in 2–3 business days&quot;</li>
                <li>&quot;Set the brand voice to friendly and casual, using &apos;we&apos; instead of &apos;I&apos;&quot;</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Playbook Management</h3>
              <p className="mb-2">Ripley creates, edits, and organizes playbooks that guide the AI in specific situations.</p>
              <ul className="list-disc pl-6 space-y-1 text-gray-600 text-sm">
                <li>&quot;Create a playbook for when customers ask about bulk pricing&quot;</li>
                <li>&quot;Update the competitor comparison playbook to mention our new free shipping&quot;</li>
                <li>&quot;Show me all active playbooks for comments&quot;</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Escalation Handling</h3>
              <p className="mb-2">When the AI Suggest Response encounters something it can&apos;t handle, it creates an escalation. Ripley helps you review and respond to these escalations efficiently.</p>
              <ul className="list-disc pl-6 space-y-1 text-gray-600 text-sm">
                <li>&quot;Show me open escalations&quot;</li>
                <li>&quot;The price for Product X is $29.99 — tell the agent&quot;</li>
                <li>&quot;Close all resolved escalations&quot;</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Conversation Management</h3>
              <p className="mb-2">Ripley can directly manage conversations, trigger the AI, or even send messages on your behalf.</p>
              <ul className="list-disc pl-6 space-y-1 text-gray-600 text-sm">
                <li>&quot;Block conversation #123 from AI suggestions — it&apos;s spam&quot;</li>
                <li>&quot;Trigger suggestions for the latest message from customer Y&quot;</li>
                <li>&quot;Send a message to customer Z saying their order shipped&quot;</li>
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Data Sync</h3>
              <p className="mb-2">Ripley ensures your data is current by managing Facebook data synchronization.</p>
              <ul className="list-disc pl-6 space-y-1 text-gray-600 text-sm">
                <li>&quot;Sync all comments from my latest post&quot;</li>
                <li>&quot;Refresh the inbox for Page X&quot;</li>
              </ul>
            </div>
          </div>
        </section>

        <section id="ripley-communication" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            How Ripley communicates
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">Ripley is designed to be:</p>
          <ul className="space-y-2 text-gray-700">
            <li><strong>Direct and concise</strong> — no fluff, no unnecessary pleasantries</li>
            <li><strong>Technically accurate</strong> — Ripley prioritizes correctness over comfort. If your instruction conflicts with how the system works, Ripley will say so rather than blindly comply.</li>
            <li><strong>Proactive</strong> — For complex tasks, Ripley creates a task list, asks clarifying questions when needed, and reports progress.</li>
            <li><strong>Transparent</strong> — You can see Ripley&apos;s reasoning, the tools it uses, and the data it queries. Nothing happens behind the scenes without visibility.</li>
          </ul>
        </section>

        <section id="drag-drop-context" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Drag & drop context
          </h2>
          <p className="text-gray-700 leading-relaxed">
            When chatting with Ripley, you can drag a conversation (message thread or comment thread) from the left panel into the Ripley chat. This gives Ripley immediate context about that specific conversation, allowing you to ask questions or give instructions about it.
          </p>
        </section>

        <section id="my-memory" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            My memory
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            <strong>In app:</strong> Avatar &gt; <strong>Memory</strong> (My memory).
          </p>
          <ul className="space-y-2 text-gray-700 mb-4">
            <li>Memory is what Ripley remembers <strong>about you</strong> (preferences, decisions, Pages you manage) to serve you better.</li>
            <li>The Memory page is <strong>read-only</strong>. Content is managed by Ripley via chat. You can <strong>view blocks</strong> and <strong>deactivate (remove) memory</strong> if needed.</li>
            <li>If empty: &quot;No active memory. The agent will build memory as you use conversations.&quot;</li>
          </ul>
        </section>

        <section id="page-and-user-memory" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Page memory and customer notes
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            <strong>Page memory</strong> is the foundational knowledge for each Facebook Page. It&apos;s always loaded into context for every conversation — think of it as the AI&apos;s training manual. Tone, products, prices, policies, FAQ — applies to the whole Page (messages and/or comments). Edit via Ripley, not directly in the app.
          </p>
          <p className="text-gray-700 leading-relaxed mb-4">
            <strong>User memory (per customer)</strong> — notes per customer (VIP, size, shipping priority, etc.). Applies to messages only. Also edited via Ripley. Builds organically as conversations happen.
          </p>
          <p className="text-gray-700 leading-relaxed text-sm">
            Separate memories exist for <strong>messages</strong> and <strong>comments</strong>, because the appropriate tone and level of detail often differ between private conversations and public comment threads.
          </p>
        </section>

        <section id="page-memory-sections" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Page memory sections
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Page Memory is organized into structured sections. It can also include <strong>images</strong> — product photos, size charts, policy documents — that the AI can reference and even send to customers when relevant.
          </p>
          <div className="overflow-x-auto mb-4">
            <table className="min-w-full border border-gray-200 rounded-lg">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left py-2 px-3 border-b border-gray-200 font-semibold text-gray-900">Section</th>
                  <th className="text-left py-2 px-3 border-b border-gray-200 font-semibold text-gray-900">Purpose</th>
                  <th className="text-left py-2 px-3 border-b border-gray-200 font-semibold text-gray-900">Example</th>
                </tr>
              </thead>
              <tbody className="text-gray-700 text-sm">
                <tr><td className="py-2 px-3 border-b border-gray-100"><strong>Brand Voice</strong></td><td className="py-2 px-3 border-b border-gray-100">How the AI should communicate</td><td className="py-2 px-3 border-b border-gray-100">Friendly, professional, use &apos;we&apos;, emoji OK in casual conversations</td></tr>
                <tr><td className="py-2 px-3 border-b border-gray-100"><strong>Products</strong></td><td className="py-2 px-3 border-b border-gray-100">Your product catalog with details</td><td className="py-2 px-3 border-b border-gray-100">Widget Pro — $49.99, available in blue/red/green, ships 2–3 days</td></tr>
                <tr><td className="py-2 px-3 border-b border-gray-100"><strong>Policies</strong></td><td className="py-2 px-3 border-b border-gray-100">Business rules</td><td className="py-2 px-3 border-b border-gray-100">Returns within 30 days, free shipping over $50</td></tr>
                <tr><td className="py-2 px-3 border-b border-gray-100"><strong>FAQ</strong></td><td className="py-2 px-3 border-b border-gray-100">Common questions and approved answers</td><td className="py-2 px-3 border-b border-gray-100">Q: Do you ship internationally? A: Yes, to 25 countries.</td></tr>
                <tr><td className="py-2 px-3 border-b border-gray-100"><strong>Instructions</strong></td><td className="py-2 px-3 border-b border-gray-100">Special directives</td><td className="py-2 px-3 border-b border-gray-100">Always ask for order number before looking up an issue</td></tr>
                <tr><td className="py-2 px-3 border-b border-gray-100"><strong>Escalation Policy</strong></td><td className="py-2 px-3 border-b border-gray-100">When to ask for help</td><td className="py-2 px-3 border-b border-gray-100">Escalate if: custom pricing requested, complaint about quality</td></tr>
                <tr><td className="py-2 px-3 border-b border-gray-100"><strong>Block Policy</strong></td><td className="py-2 px-3 border-b border-gray-100">When to stop suggesting</td><td className="py-2 px-3 border-b border-gray-100">Block if: obvious spam, automated messages, test conversations</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section id="how-playbooks-work" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            How playbooks work
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            While Page Memory is always present, Playbooks activate only when relevant. They provide specific guidance for specific situations.
          </p>
          <ol className="list-decimal list-inside space-y-2 text-gray-700 mb-4">
            <li>You create a playbook with a <strong>title</strong>, <strong>situation description</strong>, and <strong>guidance content</strong></li>
            <li>El Ripley embeds the title and situation for semantic matching</li>
            <li>When a new conversation arrives, the AI analyzes the customer&apos;s recent messages</li>
            <li>If the situation matches a playbook&apos;s description, that playbook is injected into context</li>
            <li>Multiple playbooks can activate simultaneously if the situation spans multiple topics</li>
          </ol>
          <p className="text-gray-700 leading-relaxed mb-4">
            Playbooks are <strong>reusable across pages</strong> — if you manage multiple pages, you can share playbooks while keeping page-specific memories separate.
          </p>
          <div className="overflow-x-auto mb-4">
            <table className="min-w-full border border-gray-200 rounded-lg">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left py-2 px-3 border-b border-gray-200 font-semibold text-gray-900">Playbook</th>
                  <th className="text-left py-2 px-3 border-b border-gray-200 font-semibold text-gray-900">Situation</th>
                  <th className="text-left py-2 px-3 border-b border-gray-200 font-semibold text-gray-900">Guidance</th>
                </tr>
              </thead>
              <tbody className="text-gray-700 text-sm">
                <tr><td className="py-2 px-3 border-b border-gray-100"><strong>Price Negotiation</strong></td><td className="py-2 px-3 border-b border-gray-100">Customer asks for discount or lower price</td><td className="py-2 px-3 border-b border-gray-100">We don&apos;t negotiate on listed prices. Offer loyalty discount code SAVE10. If they insist, escalate.</td></tr>
                <tr><td className="py-2 px-3 border-b border-gray-100"><strong>Competitor Comparison</strong></td><td className="py-2 px-3 border-b border-gray-100">Customer mentions competitor product</td><td className="py-2 px-3 border-b border-gray-100">Acknowledge competitor. Highlight our free shipping and 30-day returns. Don&apos;t bash competitors.</td></tr>
                <tr><td className="py-2 px-3 border-b border-gray-100"><strong>Out of Stock</strong></td><td className="py-2 px-3 border-b border-gray-100">Customer asks about unavailable product</td><td className="py-2 px-3 border-b border-gray-100">Apologize, offer to notify when restocked. Suggest similar products if available.</td></tr>
                <tr><td className="py-2 px-3 border-b border-gray-100"><strong>Complaint Handling</strong></td><td className="py-2 px-3 border-b border-gray-100">Customer expresses frustration or dissatisfaction</td><td className="py-2 px-3 border-b border-gray-100">Empathize first. Ask for order number. Don&apos;t make promises about compensation — escalate to manager.</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section id="user-memory-rules" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            User memory rules
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            For Messenger conversations, the AI maintains per-customer notes — information worth remembering for future interactions: customer preferences (sizes, colors), past issues and resolutions, VIP status or loyalty tier, relevant order history.
          </p>
          <p className="text-gray-700 leading-relaxed mb-4">User Memory follows strict rules:</p>
          <ul className="space-y-2 text-gray-700">
            <li>Only stores information useful for future conversations</li>
            <li>Never duplicates existing information</li>
            <li>Follows your page&apos;s user memory policy</li>
            <li>You can view and delete any memory block at any time</li>
          </ul>
        </section>

        <section id="memory-and-playbook" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Two ways to improve AI response quality
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            <strong>Memory (AI instructions):</strong> You teach the AI general rules for your Page — tone, products, prices, policies, rules — that apply to <strong>every</strong> conversation. This is the foundation.
          </p>
          <p className="text-gray-700 leading-relaxed mb-4">
            <strong>Playbook:</strong> You add guidance for <strong>specific situations</strong> — e.g. when a customer says &quot;too expensive&quot;, asks for a return, or compares you to another shop. The AI only uses a playbook when it recognizes that situation, so replies stay relevant and consistent.
          </p>
          <p className="text-gray-700 leading-relaxed">
            <strong>In short:</strong> Memory = general rules for the whole Page; Playbook = tactics for each type of situation. Both improve the quality of suggested replies.
          </p>
        </section>

        <section id="learning-loop" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            The learning loop
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Quality improves over time through an explicit loop:
          </p>
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 font-mono text-sm text-gray-700 space-y-2 mb-4">
            <p>Customer sends message</p>
            <p>↓</p>
            <p>AI reads Page Memory + User Memory + relevant Playbooks</p>
            <p>↓</p>
            <p>AI generates suggestions</p>
            <p>↓</p>
            <p>You review → select, edit, or reject</p>
            <p>↓</p>
            <p>AI observes your choices (which suggestion selected, edits made)</p>
            <p>↓</p>
            <p>You update Memory or create Playbooks to address gaps</p>
            <p>↓</p>
            <p>Next conversation benefits from the update</p>
            <p>↓</p>
            <p>Repeat — quality improves over time</p>
          </div>
          <Callout variant="info" title="Explicit improvement">
            This is not black-box machine learning. Every improvement is <strong>explicit</strong> — you make a change, and you see the result. The AI&apos;s knowledge is fully inspectable and fully editable at all times.
          </Callout>
        </section>
      </div>
    </>
  );
}
