import { MessageSquare, CheckCircle, Zap, UserCheck } from "lucide-react";

const benefits = [
  {
    icon: MessageSquare,
    title: "Reply suggestions in your style",
    sub: "Right prices, shipping and return policies — AI learns from what you use.",
  },
  {
    icon: CheckCircle,
    title: "You review or edit, then send — AI learns from that",
    sub: "Every time you tweak and send, suggestions get closer next time.",
  },
  {
    icon: Zap,
    title: "Turn on auto-reply when you trust it",
    sub: "Simple questions can be handled by AI; tricky ones still go to you.",
  },
  {
    icon: UserCheck,
    title: "Tricky or special cases always go to you",
    sub: "Clear escalation — you stay in control of every important conversation.",
  },
];

export default function Solution() {
  return (
    <section id="solution" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-slate-900">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white text-center mb-12">
          An AI assistant that learns from how you reply
        </h2>
        <div className="grid sm:grid-cols-2 gap-8">
          {benefits.map(({ icon: Icon, title, sub }) => (
            <div
              key={title}
              className="flex gap-4 p-4 rounded-xl bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 shadow-sm"
            >
              <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <Icon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{title}</h3>
                <p className="text-sm text-gray-600 dark:text-slate-300">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
