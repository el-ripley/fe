import type { ReactNode } from "react";
import { Info, AlertTriangle, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils/className";

type CalloutVariant = "info" | "warning" | "success";

const variants: Record<
  CalloutVariant,
  { icon: typeof Info; border: string; bg: string; title: string; titleClass: string; textClass: string }
> = {
  info: {
    icon: Info,
    border: "border-blue-500 dark:border-blue-400",
    bg: "bg-blue-50 dark:bg-blue-900/20",
    title: "Note",
    titleClass: "text-blue-900 dark:text-blue-100",
    textClass: "text-blue-800 dark:text-blue-200",
  },
  warning: {
    icon: AlertTriangle,
    border: "border-amber-500 dark:border-amber-400",
    bg: "bg-amber-50 dark:bg-amber-900/20",
    title: "Important",
    titleClass: "text-amber-900 dark:text-amber-100",
    textClass: "text-amber-800 dark:text-amber-200",
  },
  success: {
    icon: CheckCircle,
    border: "border-emerald-500 dark:border-emerald-400",
    bg: "bg-emerald-50 dark:bg-emerald-900/20",
    title: "Tip",
    titleClass: "text-emerald-900 dark:text-emerald-100",
    textClass: "text-emerald-800 dark:text-emerald-200",
  },
};

interface CalloutProps {
  variant?: CalloutVariant;
  title?: string;
  children: ReactNode;
  className?: string;
}

export function Callout({
  variant = "info",
  title,
  children,
  className,
}: CalloutProps) {
  const v = variants[variant];
  const Icon = v.icon;
  return (
    <div
      className={cn(
        "my-6 rounded-xl border-l-4 p-4",
        v.border,
        v.bg,
        className
      )}
    >
      <div className="flex items-start gap-3">
        <Icon
          className={cn("h-5 w-5 flex-shrink-0 mt-0.5", v.textClass)}
          aria-hidden
        />
        <div>
          <p className={cn("font-semibold mb-1", v.titleClass)}>
            {title ?? v.title}
          </p>
          <div className={cn("text-sm", v.textClass)}>{children}</div>
        </div>
      </div>
    </div>
  );
}
