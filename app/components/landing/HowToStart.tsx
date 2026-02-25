import { CheckCircle } from "lucide-react";

const steps = [
  "Sign in with Facebook — no new account needed.",
  "Use the dashboard free — one place for all messages and comments from your Pages.",
  "Reply right there; add AI suggestions when you want (free credits to start).",
  "Cancel anytime. You only pay when you use AI.",
];

export default function HowToStart() {
  return (
    <section id="how-to-start" className="py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white text-center mb-10">
          Get started in minutes
        </h2>
        <ul className="space-y-4">
          {steps.map((step) => (
            <li key={step} className="flex items-start gap-3">
              <CheckCircle className="h-6 w-6 text-green-500 dark:text-green-400 flex-shrink-0 mt-0.5" />
              <span className="text-gray-700 dark:text-slate-200">{step}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
