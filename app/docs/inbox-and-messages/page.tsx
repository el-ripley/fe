import Link from "next/link";
import { DocHeader, Callout } from "../../components/docs";

export default function InboxAndMessagesPage() {
  return (
    <>
      <DocHeader
        title="Inbox and messages"
        description="Main screen — left column (conversation list), center (chat with customer), right (Ripley). The dashboard is your single workspace."
      />
      <div className="space-y-10">
        <section id="conversation-list" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Conversation list (Inbox)
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            The left column is a unified, real-time feed of all incoming messages and comments across all your connected Facebook Pages. Each row is a conversation with a customer. Shows: avatar/name, latest message preview, <strong>entity</strong> (Fanpage, e.g. &quot;Your Page Name&quot;), time (e.g. &quot;1 hour ago&quot;). May include a message icon. Click a row to open the conversation in the center.
          </p>
          <ul className="space-y-2 text-gray-700 mb-4">
            <li><strong>Filter</strong> by conversation type (Messages, Comments, or All)</li>
            <li><strong>Search</strong> across conversations by content</li>
            <li><strong>See unread status</strong> at a glance with visual indicators</li>
            <li><strong>Switch between pages</strong> to focus on one page at a time</li>
          </ul>
          <p className="text-gray-700 leading-relaxed">
            Conversations update in real-time. When a customer sends a new message or posts a comment, it appears instantly — no refresh needed.
          </p>
        </section>

        <section id="chat-window" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Chat window with customer
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            When you select a conversation, the full thread opens in the middle panel. Header: customer name + entity. Main area: message history (customer on the left, Page on the right), displayed chronologically. This is where you work:
          </p>
          <ul className="space-y-2 text-gray-700 mb-4">
            <li><strong>Read the full conversation</strong> — messages or comment threads</li>
            <li><strong>Reply directly</strong> — type your response, attach images or videos, and send</li>
            <li><strong>See AI suggestions</strong> — when available, suggested replies appear for you to review</li>
            <li><strong>Select or edit suggestions</strong> — pick one as-is, or use it as a starting point and modify before sending</li>
            <li><strong>React to suggestions</strong> — like or dislike to help the AI learn your preferences</li>
            <li><strong>Mark as unread</strong> — come back to a conversation later</li>
            <li><strong>Ad context</strong> — for conversations originating from ads, see the ad details for context</li>
            <li><strong>Send private messages</strong> — from comment threads, initiate a private Messenger conversation with a commenter</li>
          </ul>
        </section>

        <section id="reply-controls" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Reply controls
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            The reply input at the bottom of the chat window includes:
          </p>
          <ul className="space-y-2 text-gray-700 mb-4">
            <li><strong>Number of suggestions</strong> to generate (1–3)</li>
            <li><strong>Model selection</strong> for the current conversation (e.g. gpt-5-mini (low))</li>
            <li><strong>Auto-suggest toggle</strong> — on/off per conversation</li>
            <li><strong>File attachments</strong> with drag-and-drop support</li>
            <li><strong>Draft persistence</strong> — your unfinished replies are saved automatically</li>
            <li><strong>Preview</strong> (eye) and <strong>regenerate</strong> (refresh) buttons when using AI suggestions</li>
          </ul>
          <p className="text-gray-700 leading-relaxed text-sm">
            Number of suggestions and auto-suggest are also configured per Page in <Link href="/docs/response-config" className="text-blue-600 hover:underline">Response config</Link>; per-conversation settings can override for the current thread.
          </p>
        </section>

        <section id="suggest-response" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Suggest Response
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            In the message thread or via Ripley, you can ask the AI to suggest a reply. You can pick one of the suggestions to send or edit it first. For a full explanation of how the AI suggests responses, see <Link href="/docs/suggest-response" className="text-blue-600 hover:underline">AI Suggest Response</Link>.
          </p>
        </section>

        <section id="block-ai" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Block AI from a conversation
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            If you don&apos;t want the AI to suggest replies for a conversation (spam, abuse, or you want to handle it manually), you can block that conversation. Ripley can block or unblock when you ask.
          </p>
          <Callout variant="info">
            In chat with Ripley, you can say &quot;block this conversation&quot; or &quot;unblock&quot; and Ripley will do it for you.
          </Callout>
        </section>

        <section id="mobile-experience" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Mobile experience
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            On mobile devices, the three-panel layout adapts to full-screen views. A floating agent button provides access to Ripley from any screen. The core workflow — browse conversations, read threads, review suggestions, send replies — works fully on mobile.
          </p>
        </section>

        <Callout variant="success" title="The dashboard is free">
          The dashboard itself — the inbox, conversation views, manual replies, search, filters — is free to use. You can use El Ripley purely as a unified Facebook inbox at no cost. AI features are optional and pay-as-you-go. See <Link href="/docs/billing" className="font-medium underline">Billing</Link>.
        </Callout>
      </div>
    </>
  );
}
