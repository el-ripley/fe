import Link from "next/link";
import { DocHeader } from "../../components/docs";

export default function FanpagesPage() {
  return (
    <>
      <DocHeader
        title="Fanpages and data sync"
        description="In app: Avatar > Fanpages > select a Page. Tabs: Response config, Inbox Sync, Comments Sync, Page Scope Users."
      />
      <div className="space-y-10">
        <section id="what-is-fanpage" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            What is a Fanpage
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Each card is a Facebook Page you manage. The card shows: Page name, type (e.g. Outdoor & Sporting Goods Company), and <strong>Page ID</strong>. The tabs below are used to configure and sync that specific Page.
          </p>
        </section>

        <section id="response-config" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Response config
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Configure how the AI suggests or sends replies when a webhook is received from Facebook. See{" "}
            <Link href="/docs/response-config" className="text-blue-600 hover:underline">
              Response Config
            </Link>{" "}
            for details.
          </p>
        </section>

        <section id="inbox-sync" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Inbox Sync
          </h2>
          <ul className="space-y-3 text-gray-700 mb-4">
            <li>
              <strong>Purpose:</strong> Sync message conversations and messages from Facebook into El Ripley.
            </li>
            <li>
              <strong>Status:</strong> Syncing | Completed | Error. Use <strong>Update status</strong> to refresh; <strong>Sync now</strong> to run a sync immediately.
            </li>
          </ul>
          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-2">Batch configuration</h3>
          <ul className="list-disc pl-6 space-y-1 text-gray-700">
            <li><strong>Conversations per batch:</strong> Number of conversations per batch (e.g. 50).</li>
            <li><strong>Messages per conversation:</strong> Max messages per conversation (e.g. 100).</li>
            <li><strong>Continue from previous cursor:</strong> Check to continue from the last sync; uncheck to sync from the beginning.</li>
          </ul>
          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-2">Current status</h3>
          <p className="text-gray-700 mb-2">
            Total conversations, Total messages, Last sync, Cursor FB (cursor state).
          </p>
          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-2">Latest job</h3>
          <p className="text-gray-700">
            Shows the most recent job in this session; may show &quot;No jobs in this session.&quot;
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">Syncing</span>
            <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800">Completed</span>
            <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-800">Error</span>
          </div>
        </section>

        <section id="comments-sync" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Comments Sync
          </h2>
          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-2">Sync Posts</h3>
          <p className="text-gray-700 mb-2">Sync the Page&apos;s posts.</p>
          <ul className="list-disc pl-6 space-y-1 text-gray-700 mb-4">
            <li><strong>Posts per batch:</strong> Number of posts per run (e.g. 25).</li>
            <li><strong>Continue from previous cursor:</strong> Same as Inbox.</li>
            <li><strong>Posts sync status:</strong> Total posts, Last sync, Cursor.</li>
            <li><strong>Sync Posts:</strong> Button to run post sync.</li>
          </ul>
          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-2">Posts list</h3>
          <p className="text-gray-700 mb-2"><strong>Show list</strong> to view synced posts.</p>
          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-2">Sync Comments for Post</h3>
          <p className="text-gray-700">
            Sync comments for a specific post. Enter <strong>Post ID</strong> (or pick from the list above) then <strong>Update</strong>.
          </p>
        </section>

        <section id="page-scope-users" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Page Scope Users
          </h2>
          <p className="text-gray-700 leading-relaxed">
            List and manage users (customers) per Page scope; used for per-customer memory (notes) and AI context.
          </p>
        </section>
      </div>
    </>
  );
}
