import Link from "next/link";
import { DocHeader, Callout } from "../../components/docs";

export default function BillingPage() {
  return (
    <>
      <DocHeader
        title="Billing"
        description="In app: Avatar > Billing (elripley.com/dashboard/billing). Transparent, consumption-based pricing — dashboard free, AI pay-as-you-go."
      />
      <div className="space-y-10">
        <section id="pricing-model" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Pricing model
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            El Ripley follows a transparent, consumption-based pricing model.
          </p>
          <div className="space-y-4 mb-4">
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <h3 className="font-semibold text-gray-900 mb-2">Free — Always</h3>
              <ul className="space-y-1 text-gray-700 text-sm list-disc list-inside">
                <li>The dashboard and unified inbox</li>
                <li>Manual replies to messages and comments</li>
                <li>Conversation search, filters, and management</li>
                <li>All Facebook Page connection and sync features</li>
              </ul>
            </div>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <h3 className="font-semibold text-gray-900 mb-2">Pay-As-You-Go — AI Features Only</h3>
              <ul className="space-y-1 text-gray-700 text-sm list-disc list-inside">
                <li>AI suggestion generation</li>
                <li>Ripley agent conversations</li>
                <li>Auto-suggest and auto-reply</li>
              </ul>
              <p className="text-gray-700 text-sm mt-2">
                You only pay when AI generates content. Every other feature — the dashboard, manual replies, data sync, conversation management — is free.
              </p>
            </div>
          </div>
          <Callout variant="success" title="Free credits to start">
            New users receive free credits to try AI features. No credit card required. No commitment. Explore how the AI learns from you before deciding to continue.
          </Callout>
          <Callout variant="info" title="Why this model">
            We believe the dashboard should be a utility, not a product. You shouldn&apos;t pay for a better inbox. The value of El Ripley is in AI assistance — and you should only pay for that value when you use it. This model also aligns with <Link href="/docs/progressive-automation" className="font-medium underline">progressive automation</Link>: in Stage 1 (dashboard only), you pay nothing. As you use more AI features, you pay proportionally. There&apos;s no cliff — no expensive subscription you need to justify. You scale spending with value.
          </Callout>
        </section>

        <section id="credit-balance" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Credit Balance
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Using AI (Ripley chat, suggest response, image description, etc.) uses <strong>credits</strong> (converted to USD). In Credit Balance you&apos;ll see:
          </p>
          <ul className="space-y-2 text-gray-700 mb-4">
            <li><strong>Current balance</strong> — Your balance (e.g. $2.78).</li>
            <li><strong>Lifetime earned</strong> — Total credits ever added (e.g. $13.00).</li>
            <li><strong>Lifetime spent</strong> — Total credits used (e.g. $10.22).</li>
            <li>Button <strong>Add to credit balance</strong> — Add more (Polar or SePay depending on config).</li>
          </ul>
        </section>

        <section id="transaction-history" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Transaction History
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Table of past transactions:
          </p>
          <ul className="space-y-2 text-gray-700 mb-4">
            <li><strong>Search:</strong> &quot;Search by description or type...&quot;.</li>
            <li><strong>Filter:</strong> Dropdown &quot;All types&quot; (filter by type: top-up, AI usage, adjustment, etc.).</li>
            <li><strong>Total:</strong> Number of transactions (e.g. &quot;Total: 67 transactions&quot;).</li>
            <li>Columns: <strong>Transaction type</strong> (e.g. &quot;AI Usage - gpt-5-nano&quot;), <strong>Amount</strong> (red when negative), <strong>Balance before</strong>, <strong>Balance after</strong>, <strong>Date</strong>, <strong>View details</strong>.</li>
          </ul>
        </section>

        <section id="add-credits" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Adding credits
          </h2>
          <ul className="space-y-4 text-gray-700">
            <li>
              <strong>Polar:</strong> Pay by credit card, Cash App, or Google Pay (USD); after successful payment, credits are added via webhook.
            </li>
            <li>
              <strong>SePay (VietQR):</strong> Get transfer/QR details, send the correct amount; the system adds credits after it receives the confirmation webhook.
            </li>
          </ul>
          <Callout variant="info" title="Tip">
            If credits are running low, add more to avoid interruption when using AI.
          </Callout>
        </section>
      </div>
    </>
  );
}
