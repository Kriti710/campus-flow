import { Icon } from "@/components/icon";

export function StatCard({
  label,
  value,
  icon,
  tone = "primary",
  hint,
}: {
  label: string;
  value: string | number;
  icon: string;
  tone?: "primary" | "secondary" | "error" | "available";
  hint?: string;
}) {
  const toneClasses: Record<string, string> = {
    primary: "bg-primary-container text-on-primary-container",
    secondary: "bg-secondary-container text-on-secondary-container",
    error: "bg-error-container text-on-error-container",
    available: "bg-status-available/15 text-status-available",
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-4 relative overflow-hidden">
      <div className="flex justify-between items-start">
        <div className="flex flex-col">
          <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
            {label}
          </span>
          <span className="font-heading text-headline-xl text-primary mt-2">
            {value}
          </span>
        </div>
        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center ${toneClasses[tone]}`}
        >
          <Icon name={icon} />
        </div>
      </div>
      {hint && (
        <span className="font-body-sm text-body-sm text-on-surface-variant">
          {hint}
        </span>
      )}
    </div>
  );
}
