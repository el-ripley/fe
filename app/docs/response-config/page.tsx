import { DocHeader, Callout } from "../../components/docs";

export default function ResponseConfigPage() {
  return (
    <>
      <DocHeader
        title="Response config (AI reply settings)"
        description="In app: Fanpages > [Page] > Response config tab."
      />
      <div className="space-y-10">
        <section id="intro" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Introduction
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            &quot;Configure automatic suggest response when receiving webhook from Facebook for this page.&quot; This config applies only to the <strong>selected Page</strong>.
          </p>
        </section>

        <section id="model-settings" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Model settings (suggest response for this page)
          </h2>
          <ul className="space-y-2 text-gray-700 mb-4">
            <li>
              <strong>Model:</strong> Dropdown to select model (e.g. gpt-5-mini) and thinking level (low / med / high). Verbosity is fixed to low.
            </li>
            <li>
              Short description: &quot;Select model and thinking level (low, med, high). Verbosity is fixed to low.&quot;
            </li>
          </ul>
        </section>

        <section id="webhook-config" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Webhook configuration
          </h2>
          <ul className="space-y-3 text-gray-700 mb-4">
            <li>
              <strong>Auto webhook suggest:</strong> Checkbox — &quot;Auto webhook suggest (suggest only, admin must be online)&quot;. When on, each time a message arrives from Facebook (webhook), the system creates a reply suggestion; admin must be online to view and send.
            </li>
            <li>
              <strong>Auto webhook Graph API:</strong> Checkbox — &quot;Auto webhook Graph API (suggest and send reply via Graph API)&quot;. When on, the system both suggests and <strong>sends</strong> the reply to Facebook automatically (no need for admin to click send).
            </li>
            <li>
              <strong>Webhook delay (seconds):</strong> Input for seconds (0 = immediate). Used to debounce and avoid triggering too often when the customer sends many messages in a row.
            </li>
          </ul>
          <Callout variant="warning" title="Important">
            Auto webhook Graph API sends messages to Facebook automatically. Only enable it when you trust how the AI replies.
          </Callout>
        </section>

        <section id="save-config" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Saving configuration
          </h2>
          <p className="text-gray-700 leading-relaxed">
            Click <strong>Save configuration</strong> to save. The config applies to the current Page.
          </p>
        </section>
      </div>
    </>
  );
}
