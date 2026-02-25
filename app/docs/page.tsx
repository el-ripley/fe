import Link from "next/link";
import {
  Bot,
  MessageSquare,
  RefreshCw,
  AlertCircle,
  CreditCard,
  Bell,
  User,
  LayoutDashboard,
  ClipboardList,
} from "lucide-react";
import { DocHeader, Callout } from "../components/docs";
import { DOCS_NAV } from "@/lib/docs/navigation";

const features = [
  {
    icon: Bot,
    title: "Ripley",
    description:
      "AI assistant in chat: analyze page data, suggest and edit \"AI instructions\", handle escalations, send messages via AI, sync data.",
  },
  {
    icon: MessageSquare,
    title: "AI suggest response",
    description:
      "Suggests replies for messages and comments; you can enable auto-suggest or auto-send via webhook.",
  },
  {
    icon: RefreshCw,
    title: "Sync",
    description:
      "Pull posts, inbox, and comments from Facebook into El Ripley so Ripley and AI have the latest data.",
  },
  {
    icon: AlertCircle,
    title: "Escalations",
    description:
      "When AI can't reply on its own (e.g. missing price, policy), it \"asks for help\"; you view and reply in the Escalations page.",
  },
  {
    icon: ClipboardList,
    title: "Playbook",
    description:
      "Guide the AI to handle specific situations — e.g. price complaints, return requests, competitor comparisons. The AI detects the situation and applies the right playbook so replies stay consistent and on-brand.",
  },
  {
    icon: CreditCard,
    title: "Billing",
    description:
      "Using AI consumes credits; add funds (Stripe or SePay) and view transaction history.",
  },
];

export default function DocsOverviewPage() {
  return (
    <>
      <DocHeader title="Introducing El Ripley" />
      <div className="space-y-10">
        <section id="executive-summary" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Executive summary
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            El Ripley is an AI-powered assistant designed for Facebook Page operators and customer service teams. It sits alongside your existing workflow — not replacing your team, but amplifying their ability to respond faster, more consistently, and with less effort.
          </p>
          <p className="text-gray-700 leading-relaxed mb-4">
            The core philosophy is simple: <strong>you stay in control.</strong> El Ripley learns from how you reply, adapts to your brand voice, and progressively handles more conversations as trust builds. At any point, you can review, edit, or override any AI suggestion. When the AI encounters something it can&apos;t handle, it asks you for help — not the customer.
          </p>
          <p className="text-gray-700 leading-relaxed mb-4">
            El Ripley is not a chatbot. It is not a black box that talks to your customers. It is a smart assistant that works <em>with</em> your team, learns from your decisions, and only automates what you explicitly allow it to automate.
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mt-4">
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-center">
              <span className="text-2xl font-bold text-gray-900">63%</span>
              <p className="text-sm text-gray-600 mt-1">routine questions handled by AI</p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-center">
              <span className="text-2xl font-bold text-gray-900">~70%</span>
              <p className="text-sm text-gray-600 mt-1">time saved per week on replies</p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-center">
              <span className="text-2xl font-bold text-gray-900">3–5x</span>
              <p className="text-sm text-gray-600 mt-1">increase in reply productivity</p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-center">
              <span className="text-2xl font-bold text-gray-900">98%</span>
              <p className="text-sm text-gray-600 mt-1">team satisfaction rate</p>
            </div>
          </div>
          <p className="text-gray-500 text-sm mt-2">Key metrics from early adopters.</p>
        </section>

        <section id="the-problem" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            The problem
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Facebook Pages that serve customers face a compounding challenge:
          </p>
          <ul className="space-y-2 text-gray-700 mb-4">
            <li><strong>Volume.</strong> Every post generates comments. Every ad generates inquiries. Every message expects a fast reply. A single page with moderate engagement can receive hundreds of messages and comments per day.</li>
            <li><strong>Consistency.</strong> Multiple team members replying across shifts means inconsistent tone, conflicting information, and missed context.</li>
            <li><strong>Speed.</strong> Customers expect near-instant replies. Facebook&apos;s own metrics penalize slow response times.</li>
            <li><strong>Repetition.</strong> The vast majority of customer inquiries are variations of the same questions — pricing, shipping, returns, availability. Your team answers these hundreds of times.</li>
            <li><strong>Knowledge.</strong> Products change, policies update, promotions rotate. Keeping every team member current on every detail is a training challenge that never ends.</li>
          </ul>
          <p className="text-gray-700 leading-relaxed">
            Existing solutions — canned responses, rule-based bots, outsourced support — either frustrate customers with robotic interactions or fail to capture the nuance of real conversations.
          </p>
        </section>

        <section id="solution" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            The El Ripley solution
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            El Ripley addresses these challenges with a layered approach. Each layer builds on the previous. You can use just the dashboard as a free inbox tool. You can add AI suggestions and review every one. Or you can enable full auto-reply for routine questions while keeping complex situations under human control.
          </p>
          <div className="overflow-x-auto mb-4">
            <table className="min-w-full border border-gray-200 rounded-lg">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left py-2 px-3 border-b border-gray-200 font-semibold text-gray-900">Layer</th>
                  <th className="text-left py-2 px-3 border-b border-gray-200 font-semibold text-gray-900">What it does</th>
                  <th className="text-left py-2 px-3 border-b border-gray-200 font-semibold text-gray-900">Who controls it</th>
                </tr>
              </thead>
              <tbody className="text-gray-700">
                <tr><td className="py-2 px-3 border-b border-gray-100"><strong>Dashboard</strong></td><td className="py-2 px-3 border-b border-gray-100">Unified inbox for all Facebook messages and comments</td><td className="py-2 px-3 border-b border-gray-100">You</td></tr>
                <tr><td className="py-2 px-3 border-b border-gray-100"><strong>AI Suggest Response</strong></td><td className="py-2 px-3 border-b border-gray-100">Generates reply suggestions in your brand voice</td><td className="py-2 px-3 border-b border-gray-100">AI, reviewed by you</td></tr>
                <tr><td className="py-2 px-3 border-b border-gray-100"><strong>Ripley (Management Agent)</strong></td><td className="py-2 px-3 border-b border-gray-100">Helps you set up, tune, and manage the AI</td><td className="py-2 px-3 border-b border-gray-100">AI + You, collaboratively</td></tr>
                <tr><td className="py-2 px-3 border-b border-gray-100"><strong>Memory & Playbooks</strong></td><td className="py-2 px-3 border-b border-gray-100">Stores your business knowledge and situational guidance</td><td className="py-2 px-3 border-b border-gray-100">You, via Ripley</td></tr>
                <tr><td className="py-2 px-3 border-b border-gray-100"><strong>Escalation System</strong></td><td className="py-2 px-3 border-b border-gray-100">AI asks for help when it encounters the unknown</td><td className="py-2 px-3 border-b border-gray-100">AI initiates, you resolve</td></tr>
                <tr><td className="py-2 px-3 border-b border-gray-100"><strong>Auto-Reply</strong></td><td className="py-2 px-3 border-b border-gray-100">AI sends replies automatically for approved scenarios</td><td className="py-2 px-3 border-gray-100">You enable, AI executes</td></tr>
              </tbody>
            </table>
          </div>
          <Callout variant="success" title="Gradual, transparent, reversible">
            The transition from manual to automated is gradual, transparent, and reversible. See <Link href="/docs/progressive-automation" className="font-medium underline">Progressive Automation</Link> for the full journey.
          </Callout>
        </section>

        <section id="what-is-el-ripley" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            What is El Ripley
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            El Ripley helps you manage your Facebook Page and respond to customers more effectively. It is:
          </p>
          <ul className="space-y-1 text-gray-700 mb-4 list-disc list-inside">
            <li>A unified dashboard for managing Facebook Page messages and comments</li>
            <li>An AI reply assistant that suggests responses in your voice</li>
            <li>A management agent (Ripley) that helps you configure and tune the AI</li>
            <li>A knowledge system (Memory & Playbooks) that stores your business rules</li>
            <li>An escalation system where AI asks you for help instead of guessing</li>
          </ul>
          <p className="text-gray-700 leading-relaxed mb-4">The app includes:</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {features.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="flex gap-4 p-4 rounded-xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                  <Icon className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
                  <p className="text-sm text-gray-600">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="what-is-not" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            What El Ripley is not
          </h2>
          <ul className="space-y-2 text-gray-700">
            <li><strong>Not a chatbot</strong> — it doesn&apos;t directly talk to customers without your approval</li>
            <li><strong>Not a replacement for your team</strong> — it amplifies their capability</li>
            <li><strong>Not a one-size-fits-all solution</strong> — it learns <em>your</em> specific business</li>
            <li><strong>Not a black box</strong> — you can see exactly what the AI sees, how it reasons, and why it suggests what it suggests</li>
          </ul>
        </section>

        <section id="who-its-for" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Who it&apos;s for
          </h2>
          <ul className="space-y-2 text-gray-700">
            <li><strong>Fanpage operators</strong> managing customer inquiries across posts and messages</li>
            <li><strong>Customer service teams</strong> handling high-volume Facebook support</li>
            <li><strong>Small businesses</strong> that need enterprise-level response quality without enterprise-level headcount</li>
            <li><strong>Agencies</strong> managing multiple client pages with different brands and policies</li>
          </ul>
        </section>

        <section id="navigation" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            App navigation
          </h2>
          <ul className="space-y-3 text-gray-700">
            <li className="flex items-start gap-2">
              <span className="font-medium text-gray-900">Header:</span>
              <span>
                El Ripley logo, search, notifications (bell), user avatar.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-medium text-gray-900">Avatar (dropdown):</span>
              <span>
                Fanpages, Billing, Agent settings, Suggest Response, Media, Memory, Playbook, Escalations, Logout.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-medium text-gray-900">Main view:</span>
              <span>
                Inbox (conversation list) | Chat window with customer | Ripley panel (chat with AI assistant).
              </span>
            </li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <div className="flex items-center gap-2 rounded-lg bg-gray-100 px-3 py-2 text-sm">
              <LayoutDashboard className="h-4 w-4 text-gray-600" />
              <span>Inbox — Chat — Ripley</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-gray-100 px-3 py-2 text-sm">
              <Bell className="h-4 w-4 text-gray-600" />
              <span>Notifications</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-gray-100 px-3 py-2 text-sm">
              <User className="h-4 w-4 text-gray-600" />
              <span>Avatar & menu</span>
            </div>
          </div>
        </section>

        <section id="docs-and-support" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Docs & support
          </h2>
          <ul className="space-y-2 text-gray-700">
            <li>
              <strong>Docs:</strong>{" "}
              <a
                href="https://elripley.com/docs"
                className="text-blue-600 hover:underline"
              >
                https://elripley.com/docs
              </a>
            </li>
            <li>
              <strong>Feedback:</strong>{" "}
              <a
                href="https://m.me/elripley"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                m.me/elripley
              </a>
            </li>
          </ul>
        </section>

        <section className="pt-8 border-t border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Explore by topic
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {DOCS_NAV.filter((item) => item.href !== "/docs").map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 p-4 rounded-xl border border-gray-200 bg-white hover:border-blue-200 hover:shadow-md transition-all group"
              >
                <item.icon className="h-5 w-5 text-gray-500 group-hover:text-blue-600 transition-colors" />
                <span className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                  {item.title}
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
