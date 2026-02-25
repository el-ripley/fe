import { DocHeader } from "../../components/docs";

export default function AgentSettingsPage() {
  return (
    <>
      <DocHeader
        title="Agent Settings"
        description="In app: Avatar > Agent settings."
      />
      <div className="space-y-10">
        <section id="context-management" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Context management settings
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            &quot;Configure token limits, buffer, and models for the conversation.&quot;
          </p>
          <ul className="space-y-2 text-gray-700">
            <li>
              <strong>Context Token Limit:</strong> Max tokens for context (e.g. 200000). Helper: &quot;Token limit for context (must be greater than 0)&quot;.
            </li>
            <li>
              <strong>Context Buffer Percent:</strong> Buffer percent (0–100). Helper: &quot;Buffer percent (0-100)&quot;.
            </li>
            <li>
              <strong>Summarizer Model:</strong> Model used for summarization (dropdown, e.g. gpt-5-nano). Helper: &quot;Model used for summarization&quot;.
            </li>
            <li>
              <strong>Vision Model:</strong> Model used for images (dropdown). Helper: &quot;Model used for vision&quot;.
            </li>
          </ul>
        </section>

        <section id="supported-models" className="scroll-mt-24">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 mt-12 pb-2 border-b border-gray-200">
            Supported models (OpenAI)
          </h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            &quot;Prices are shown in USD per 1M tokens (reference from backend).&quot; Each model has a card with <strong>Context window</strong> (token count), <strong>INPUT</strong> (price per 1M input tokens), <strong>OUTPUT</strong> (price per 1M output tokens). E.g. gpt-5.2, gpt-5 with 400,000-token context. Use this to estimate cost when choosing a model for conversation or suggest response.
          </p>
        </section>
      </div>
    </>
  );
}
