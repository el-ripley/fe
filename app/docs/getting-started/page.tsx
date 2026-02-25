import Link from "next/link";
import { DocHeader, Callout } from "../../components/docs";

export default function GettingStartedPage() {
  return (
    <>
      <DocHeader
        title="Getting Started with El Ripley"
        description="Sign in, connect your Fanpage, and start using Ripley in a few steps. Getting started takes minutes, not days."
      />
      <div className="space-y-10">
        <section id="login" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Sign in with Facebook
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            No new account to create. Sign in with your Facebook account and grant access to the Pages you want to manage. El Ripley uses Facebook&apos;s official OAuth — your credentials are never stored by us. You need access to manage at least one Fanpage.
          </p>
        </section>

        <section id="first-steps" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Six steps to get started
          </h2>
          <ol className="space-y-6 list-none">
            <li className="flex gap-4">
              <span className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-white flex items-center justify-center font-bold text-sm">
                1
              </span>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Sign in with Facebook</h3>
                <p className="text-gray-700 mb-2">
                  Sign in with your Facebook account and grant access to the Pages you want to manage. El Ripley uses Facebook&apos;s official OAuth — your credentials are never stored by us.
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <span className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-white flex items-center justify-center font-bold text-sm">
                2
              </span>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Sync your data</h3>
                <p className="text-gray-700 mb-2">
                  El Ripley automatically syncs your pages&apos; posts, messages, and comments. Your inbox is ready immediately. Check that your Page is connected (avatar &gt; Fanpages). If there&apos;s no data yet, run a sync — see <Link href="/docs/fanpages" className="text-blue-600 hover:underline">Fanpages & Sync</Link>.
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <span className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-white flex items-center justify-center font-bold text-sm">
                3
              </span>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Use the dashboard (free)</h3>
                <p className="text-gray-700 mb-2">
                  Start managing your conversations from the unified inbox. Reply to messages and comments directly. This is free and always will be.
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <span className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-white flex items-center justify-center font-bold text-sm">
                4
              </span>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Add AI when ready</h3>
                <p className="text-gray-700 mb-2">
                  When you&apos;re ready to try AI suggestions: open a conversation, click the lightbulb icon, review the suggestions, then select, edit, or dismiss. Free credits are provided — no card needed.
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <span className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-white flex items-center justify-center font-bold text-sm">
                5
              </span>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Teach the AI your business</h3>
                <p className="text-gray-700 mb-2">
                  Chat with Ripley to set up: your brand voice and tone, product catalog and pricing, policies (shipping, returns, support hours), escalation rules (when should the AI ask for help?), and playbooks for specific situations. See <Link href="/docs/ripley-and-memory" className="text-blue-600 hover:underline">Ripley, Memory & Playbook</Link>.
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <span className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-white flex items-center justify-center font-bold text-sm">
                6
              </span>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Scale at your pace</h3>
                <p className="text-gray-700 mb-2">
                  As you see the AI performing well, gradually enable auto-suggest, then auto-reply for routine conversations. Monitor quality through Suggest Response History and escalations. Adjust Memory and Playbooks as your business evolves. See <Link href="/docs/progressive-automation" className="text-blue-600 hover:underline">Progressive Automation</Link>.
                </p>
              </div>
            </li>
          </ol>
          <Callout variant="success" title="Free credits to start">
            New users receive free credits to try AI features. No credit card required. No commitment.
          </Callout>
          <Callout variant="info" title="More detail">
            Step-by-step details for sync and response settings are in <Link href="/docs/response-config" className="font-medium underline">Response Config</Link> and <Link href="/docs/fanpages" className="font-medium underline">Fanpages & Sync</Link>.
          </Callout>
        </section>

        <section id="chat-with-ripley" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Chat with Ripley
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            In the right panel, type in &quot;Type a message for the agent...&quot; to ask Ripley to: view messages, suggest replies, edit memory, check escalations, run sync, and more.
          </p>
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 font-mono text-sm text-gray-700">
            Type a message for the agent...
          </div>
        </section>

        <section className="pt-8 border-t border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Next steps</h2>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/docs/fanpages"
              className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
            >
              Fanpages & Sync
            </Link>
            <Link
              href="/docs/response-config"
              className="inline-flex items-center rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Response Config
            </Link>
            <Link
              href="/docs/ripley-and-memory"
              className="inline-flex items-center rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Ripley, Memory & Playbook
            </Link>
            <Link
              href="/docs/progressive-automation"
              className="inline-flex items-center rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Progressive Automation
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
